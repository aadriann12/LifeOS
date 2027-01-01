# Vercel and Supabase deployment

## Enable a private workspace

The public Vercel build runs the browser-local demo with no credentials. Enabling cloud accounts requires a Supabase project reserved for LifeOS with email confirmation enabled. Use one canonical Vercel URL so the browser can complete the PKCE exchange on the same origin that started it.

1. In a new Supabase project, apply [001.sql](../supabase/001.sql), [002.sql](../supabase/002.sql), [003.sql](../supabase/003.sql) and [the verified email migration](../supabase/migrations/20261227224240_verified_email_accounts.sql) in order. Never rerun them blindly on an existing database.
2. For optional Google sign-in, in Google Auth Platform, create a Web application OAuth client. Add the exact callback shown by Supabase under **Authentication → Sign In / Providers → Google** as an authorized redirect URI. If the Google app is in testing, add the intended Google account as a test user.
3. For OAuth, enable Google under **Authentication → Sign In / Providers** in Supabase. Enter the Google client ID and client secret there. Enable email sign-in with confirmation. Disable anonymous sign-in and unused providers. Set **Site URL** to the canonical Vercel origin. Add its exact `/access` URL to **Redirect URLs**.
4. In Vercel project settings add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for Production. Copy only the project URL and publishable key from Supabase. Redeploy `main` to embed them in the client build.
5. Open `/about` on the canonical origin and choose **Crear cuenta** and confirm the email on the same browser. Confirm that the cloud workspace starts empty. Create a test task and sign in from a separate browser profile to confirm that the task is present. Use a second approved test identity to verify isolation before inviting other users.

The Google secret belongs in Supabase Auth. Keep database passwords and Supabase secret or `service_role` keys out of Vercel, the browser, GitHub and chat. The running focus timer stays on the device until a session is recorded. Workspace items and settings are saved to PostgreSQL when using `/access`.

## Private staging

1. Use Node 24, a clean Supabase project and a private staging origin. Run supabase/001.sql, supabase/002.sql, supabase/003.sql and supabase/migrations/20261227224240_verified_email_accounts.sql in order once with the SQL editor. Check that Auth, public and storage permissions have no legacy grants.
2. Create a Google web OAuth client. Add the exact callback shown by Supabase (https://PROJECT.supabase.co/auth/v1/callback). Configure the consent screen and two synthetic test identities. Put client ID and secret only in Supabase Auth. Enable confirmed email, optionally Google, and disable anonymous sign-in.
3. Set Auth Site URL to the staging origin. Allowlist the exact /access URL and http://localhost:3000/access for local work. Avoid wildcard production redirects.
4. Configure the variables listed in .env.example in Vercel for staging. Use the public publishable key. Select Next.js and Node 24, install with npm ci, build with npm run build. Protect the preview. Test /about → Google → /access in separate profiles. Build again when public environment values change.
5. For self-hosting use npm start behind TLS. Do not serve the app as a static export. Add a request-size limit and rate limiting at the edge. Keep database and Auth logs free of payloads. Back up before schema changes. Recover via an isolated snapshot and confirm policies before switching traffic.

## Release gates
- GitHub: owner chooses license, private reports enabled, branch review and CI required, scan entire history, verify screenshot and copy, owner authorizes publication.
- Real users: complete live login, isolation, revocation and erasure tests, restore rehearsal, quota controls, accessibility and privacy review, incident ownership and monitoring. Do not promote until these gates pass.
- Cost: local demo requires no paid APIs. Staging may fit provider free allowances subject to eligibility. Budget separately for database compute, storage, backup retention, traffic, hosting and domain. No production estimate without usage and current commercial terms.

## Password recovery

Use the same browser and origin to request and open recovery links. Supabase exchanges the PKCE code at /access. Configure custom SMTP for delivery outside the Supabase team. The built-in mailer has strict recipient and rate limits. Configure a minimum password length of 12 in Supabase to enforce the form rule at the provider.

## Transport checks

Set both Supabase variables or leave both empty. Use the canonical HTTPS origin without user information, path or query, and a key beginning with `sb_publishable_`. Legacy JWT keys are rejected. Use `npm run dev` on loopback or HTTPS for local accounts. A production build served on local HTTP blocks accounts.

Before release, verify HTTP redirects to the HTTPS origin, the certificate is valid, HSTS is present, and anonymous GET requests to `/api/data` return 401. In an isolated browser profile check that login targets the intended HTTPS Auth endpoint. Never export request bodies, HAR files or bearer headers.

For optional ChatGPT access, apply the calendar connector migration after the account migrations and follow the [connection and revocation instructions](integrations.md#chatgpt-calendar).
