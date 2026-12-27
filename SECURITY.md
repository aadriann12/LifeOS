# Security
Only the current development branch receives fixes. Keep deployments private during development. Report issues through GitHub private vulnerability reporting once enabled, or contact the maintainer privately. Include affected revision, synthetic reproduction and impact. Never attach credentials, OAuth codes, backups or user content. Rotate exposed secrets, revoke sessions and investigate scope before restoring service. Test migrations on disposable databases.

## Before pushing
Keep local settings in .env.local. All NEXT_PUBLIC values become visible to visitors. Use the Supabase publishable key only. Keep the Google client secret in Supabase Auth. Do not commit browser profiles, database dumps, account exports, service role keys or screenshots of private workspaces.

Check the staged file list with `git diff --cached --name-status`. With Gitleaks 8.30.1 installed, run `gitleaks git --staged --redact=100 .` before committing and `gitleaks git --log-opts="--all --full-history" --redact=100 .` before pushing. If a credential is found, stop, revoke it and remove it from every affected revision before publishing. CI checks already pushed content and cannot prevent initial exposure.
