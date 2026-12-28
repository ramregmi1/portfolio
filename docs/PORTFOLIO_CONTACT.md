# Private portfolio contact inbox

The public form stores messages in Supabase with a validated, rate-limited anonymous RPC. It does **not** send email or enable the Career Agent's email automation. The owner reads messages under Career Agent → Messages and may reply manually by email.

Run `supabase/migrations/202612280002_portfolio_contact.sql` once in the existing dedicated Career Agent Supabase project. The migration adds a new table and function, without modifying existing data. It requires exactly one initialized workspace. Existing server-only `CAREER_SUPABASE_URL`, `CAREER_SUPABASE_ANON_KEY`, and `CAREER_OWNER_ID` are sufficient. Never add the service-role key to Vercel. The public key is allowed to call the intake function, not read or directly write the table. Only the message owner can read or mark a message read. No public user can choose the owner.

Limits: four attempts per ten minutes per server instance/IP; the database additionally enforces 3 successful submissions per sender per hour, 40 per rolling 24 hours, and 2,000 retained messages. These limits are not a guarantee against spam; the owner can monitor and remove obsolete messages through the Supabase dashboard if necessary. Never enter passwords or sensitive information in the form. Replies are manual and require review.
