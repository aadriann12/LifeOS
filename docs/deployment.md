# Private staging

1. Use Node 24, a clean Supabase project and a private staging origin. Run supabase/001.sql, supabase/002.sql and supabase/003.sql in order once with the SQL editor. Check that Auth, public and storage permissions have no legacy grants.
2. Create a Google web OAuth client. Add the exact callback shown by Supabase (https://PROJECT.supabase.co/auth/v1/callback). Configure the consent screen and two synthetic test identities. Put client ID and secret only in Supabase Auth. Enable Google and disable email, anonymous and other providers.
3. Set Auth Site URL to the staging origin. Allowlist the exact /access URL and http://localhost:3000/access for local work. Avoid wildcard production redirects.
4. Configure the variables listed in .env.example in Vercel for staging. Use the public publishable key. Select Next.js and Node 24, install with npm ci, build with npm run build. Protect the preview. Test /about → Google → /access in separate profiles. Build again when public environment values change.
5. For self-hosting use npm start behind TLS. Do not serve the app as a static export. Add a request-size limit and rate limiting at the edge. Keep database and Auth logs free of payloads. Back up before schema changes. Recover via an isolated snapshot and confirm policies before switching traffic.

## Release gates
- GitHub: owner chooses license, private reports enabled, branch review and CI required, scan entire history, verify screenshot and copy, owner authorizes publication.
- Real users: complete live login, isolation, revocation and erasure tests, restore rehearsal, quota controls, accessibility and privacy review, incident ownership and monitoring. Do not promote until these gates pass.
- Cost: local demo requires no paid APIs. Staging may fit provider free allowances subject to eligibility. Budget separately for database compute, storage, backup retention, traffic, hosting and domain. No production estimate without usage and current commercial terms.
