# RPR Career Agent — private career workspace

This adds a private Next.js administration workspace at `/admin/career/`. The public portfolio, AI Lab, project showcases, contact route and existing assets are unchanged. A separate GitHub Actions worker handles scheduled jobs; the Vercel application never sends applications.

## 1. Start on free services

- Create a **free Supabase** project and never enable paid add-ons. In Authentication, disable new-user signups and manually create/confirm your own email/password user. Copy that user's UUID (Owner ID). Do not use your GitHub or Gmail password here.
- Open SQL Editor and run `supabase/migrations/202612280001_career.sql` once. This creates only new `career_*` tables and a private `career-cvs` bucket. Do not run it against the wrong project. No public CV is modified.
- Use the project's API URL and **legacy anon JWT** for the admin app. Use the **legacy service_role JWT** only for the worker. Treat service role as highly privileged.
- In Vercel's existing portfolio project, add server-only environment variables:

| Variable | Value |
|---|---|
| CAREER_SUPABASE_URL | Supabase project URL (https://…supabase.co) |
| CAREER_SUPABASE_ANON_KEY | Supabase legacy anon key |
| CAREER_OWNER_ID | your confirmed Auth user UUID |
| CAREER_PUBLIC_ORIGIN | https://ram-prasad-remi-portfolio.vercel.app |

No `NEXT_PUBLIC_` variables or service-role key are necessary. Redeploy the reviewed branch after approval, using the Next.js preset (not static export). For local development use `.env.local` and `CAREER_PUBLIC_ORIGIN=http://localhost:3000`, then `npm install`, `npm run dev`. The owner signs into `/admin/career/`, initializes the workspace, reviews CV facts, and uploads an original PDF (up to 2 MB). Sessions require re-login after at most one hour. Use a unique strong password and disable public signups. The dashboard shows configuration guidance until configured; it does not expose private data.

## 2. Configure GitHub Actions

On the portfolio GitHub repository: Settings → Secrets and variables → Actions. Create repository secrets:

- `CAREER_SUPABASE_URL`, `CAREER_OWNER_ID`, `CAREER_SUPABASE_SERVICE_ROLE_KEY`.

Keep these additional secrets **unset** until separately ready: `CAREER_ENABLE_REAL_SENDING`, `CAREER_ENABLE_GMAIL_MONITORING`, `CAREER_ENABLE_DAILY_SUMMARY`, `CAREER_GMAIL_CLIENT_ID`, `CAREER_GMAIL_CLIENT_SECRET`, `CAREER_GMAIL_REFRESH_TOKEN`, `CAREER_SUMMARY_EMAIL`, `CAREER_GEMINI_KEY`.

Repository variable `CAREER_DRY_RUN` must remain unset or `true` for discovery and preparation only. The scheduled worker runs at 01:15 UTC (07:00 Nepal) daily after its workflow lands on the default branch. GitHub may delay scheduled jobs and disable inactive public-repository schedules; this is not an exact-time SLA. Schedule is changed in the workflow file; it is not a dashboard field.

## 3. Discovery and dry run

In the private dashboard, add a supported, permitted board source:
- Greenhouse: company's public board token and authentic company display name.
- Lever: company's public postings token and company name.
- Remotive: private one-owner discovery, attribution retained, max one fetch per day. Do not republish, solicit signup for access, or distribute listings.

Other portals (Merojob, JobsNepal, Kumari Job, LinkedIn, Wellfound, Indeed etc.) are manual import only unless a documented authorized integration is added. No scraping, CAPTCHA bypass, account automation, guessed emails or automatic external portal applications. Use original listing URL, description and published compensation/deadline, if available. Apply on the original external portal manually, then record the submission.

Select preferences and confirm only skills actually present in the current CV; a degree in progress is not completed. Enable automation, turn off Emergency stop, choose approval mode and keep real sending disabled. Under Actions → RPR Career Agent → Run workflow, choose dry_run=true. Alternatively, once the workflow is on main:

```powershell
gh workflow run career-agent.yml --ref main -f dry_run=true
gh run list --workflow career-agent.yml --limit 5
```

Dry runs may save jobs, match records and drafts, but cannot send, monitor or send summaries. No external accounts are necessary for baseline deterministic matching. Review the dashboard to confirm counts, match explanations, draft contents, notifications and quota reservations. A job can be added manually and prepared, but draft generation waits for an enabled worker run. The initial workspace is paused, and sending is disabled. No sources are silently preconfigured.

## 4. Optional Gemini (not required)

Create a Google AI Studio key for a project on the free tier only. Verify current free-tier availability of your selected model, limits and data policy; do not attach billing. Set secret `CAREER_GEMINI_KEY`, variables `CAREER_GEMINI_MODEL` (exact eligible model name, without models/ prefix) and `CAREER_GEMINI_FREE_TIER_CONFIRMED=YES`. Enable AI in the dashboard. Only bounded public job title/description text with contact redactions is sent; Gemini never receives the CV, applicant identity, credentials, draft history or inbox. Output is allowlisted advisory technical-term extraction, cannot inflate matching scores, does not execute instructions, and falls back to local matching if unavailable. Free-tier content use may differ from paid-tier privacy terms.

## 5. Optional Gmail — keep real sending off until explicitly approved

Create your own Google Cloud project and enable Gmail API. Configure OAuth consent, with yourself as an allowed user if in Testing. Generate a Web application OAuth client with https://developers.google.com/oauthplayground as an authorized redirect URI if using OAuth Playground. In OAuth Playground settings select Use your own OAuth credentials, authorize your Gmail account and exchange the authorization code for tokens. Use `https://www.googleapis.com/auth/gmail.send` for sending; add `https://www.googleapis.com/auth/gmail.readonly` only if you want thread monitoring. These scopes are sensitive/restricted and account/consent policies apply. Never publish OAuth credentials or tokens, and never paste them into chat or logs. Testing-mode refresh tokens for these scopes commonly expire after seven days. Production consent/verification requirements vary; do not bypass them.

Store the client ID, secret and refresh token in their GitHub Actions secrets above. Use a dedicated application Gmail account if possible. Confirm the address and review your CV before enabling anything. For optional monitoring or summary, use corresponding explicit YES secrets and dashboard toggles; the summary recipient must be your own verified email. For real applications only after approval:
1. Review each original listing. Verify target email and application method through the dashboard, never infer an address.
2. Start in approval mode. Review your exact CV and message; approve the draft.
3. Set the repository secret CAREER_ENABLE_REAL_SENDING=YES, allow real sending in dashboard using its additional acknowledgement, and deliberately run a non-dry workflow or set CAREER_DRY_RUN=false for future scheduled runs.
4. Review the Gmail Sent folder and dashboard. A Gmail message ID means Gmail accepted the request, not recipient delivery.

Autonomous mode can prepare eligible applications and send only to individually owner-verified recruiting addresses, never unverified recipients. A deterministic match minimum (80 default), no review flags, active CV, confirmed profile, open listing, recent verification and fresh listing, and explicit worker/dashboard switches are required. A database lock reserves each attempt at most once, caps daily attempts at 20 (configurable lower), and limits one attempt per company or recipient in 24h. Ambiguous outcomes remain uncertain and are never automatically resent. Emergency stop blocks future automated operations but cannot recall an accepted message. Replies and interview invitations are classified from snippets, for review only. No automatic recruiter replies are sent. Seven-day follow-up dates are reminders, not automatic follow-up emails.

## 6. Cost and operations

Target: no mandatory paid service, not a guarantee of account-wide zero billing. Use GitHub hosted runners within the account's included usage; public repositories have free standard hosted runner usage under current GitHub policy. Vercel Hobby is for eligible personal non-commercial use. Supabase Free currently has 500 MB DB, 1 GB storage and may pause after inactivity. Check provider dashboards and current terms before enabling optional integrations. Gemini free quotas vary by model, project and region. The worker reserves up to 10 source API calls/day, 30 results/source, 150 recent jobs/run, 5 Gemini calls/Pacific day, 20 Gmail application attempts/Nepal day, 40 thread reads/Nepal day, and one daily summary. These are local conservative limits, not end-to-end provider billing meters; responses can pause on quota/permission errors. GitHub job timeout is 15 min. Review the provider usage dashboard; pause the agent if nearing limits. Manually delete obsolete data or deactivate sources to keep long-term usage below free quotas.

Official references (review before setup):
- https://supabase.com/pricing
- https://vercel.com/docs/plans/hobby
- https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule
- https://ai.google.dev/gemini-api/docs/pricing and https://ai.google.dev/gemini-api/docs/rate-limits
- https://developers.google.com/identity/protocols/oauth2 and https://developers.google.com/workspace/gmail/api/auth/scopes
- https://developers.greenhouse.io/job-board.html, https://github.com/lever/postings-api, https://remotive.com/api/remote-jobs

## 7. Tests and review boundaries

```powershell
npm ci
npm run typecheck
node --test scripts/career/*.test.mjs
npm run build
```

CI runs these without account secrets. Tests exercise matching, fraud flags, job source adapter using mocked HTTP, dates, fingerprints, MIME validation, draft evidence and advisory response classification. SQL, private auth/storage and Gmail require a separately configured test account/project to verify end-to-end. No real email has been sent by development or tests.

Current intentional constraints: deterministic template uses only confirmed CV facts; the uploaded original PDF is attached (no fabricated CV versions or automatic PDF rewriting). Salary is a manual-review note, not used to infer compensation. Listing closure with no explicit deadline requires owner verification; providers may remove postings without warning. No global inbox scrape or automatic responses. The app shows recent bounded records and reply rates, not a complete historical export or provider billing dashboard. No service has been configured or deployed by this source change.
