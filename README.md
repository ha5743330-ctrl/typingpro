# TypingPro

Hard typing tests for data entry jobs: difficult words, signs, numbers and CNICs, scored like TypingMaster.

**Stack:** Next.js 14 (App Router, JavaScript) · Supabase Postgres via the `postgres` package · Vercel · JWT cookie auth (jose + bcryptjs). Plain CSS.

No Prisma: nothing extra is downloaded during `npm install`, and there are no migrations to run.

## Features

- **Pages:** Home, Test, Leaderboard, Tips, About, Contact, Login, Signup, My progress, Admin
- **Test levels:** Hardest + signs, Difficult words, Nonsense words, Official text, Random records, Mixed
- **Exam behaviour:** real exam view (only wrong words turn red), optional no-backspace mode, paste blocked
- **Scoring:** 5 chars = 1 word; each wrong word deducts 5 chars
- **Login + history:** every result saved, progress chart, averages
- **Leaderboard:** best net WPM per user by test length, all time / 30 days / 7 days, only results with 90%+ accuracy
- **Admin panel:** add/edit/hide/delete passages, read contact messages, make admins, clear a cheater's results, delete users
- **Daily challenge:** a consistent one-minute mixed-level test each UTC day, with a browser-local completion streak
- **Practice goals:** choose a daily minutes target and track completed test time in this browser
- **Theme:** system-aware light/dark mode with a saved manual choice
- **Indexing:** sitemap and robots routes, public-page metadata, and noindex account/admin pages

## Setup

1. **Database (once):** Supabase dashboard → **SQL Editor** → **New query** → paste all of `db/setup.sql` → **Run**.
   It creates a separate `typingpro` schema with 4 tables and 24 passages. Your other tables in `public` are not touched. Safe to run again.
2. **Env:** copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL`: Supabase → **Connect** → **Transaction pooler** (port 6543), with your database password in place of `[YOUR-PASSWORD]`
   - `AUTH_SECRET`: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `ADMIN_EMAIL`: your email
   - `NEXT_PUBLIC_SITE_URL`: your production site's origin (for example `https://typingpro.example.com`); this is used for sitemap and metadata URLs
3. **Run:**
   ```bash
   npm install
   npm run dev
   ```
4. Open http://localhost:3000 → **Sign up** with your `ADMIN_EMAIL`. That account is admin automatically.

Run the focused unit tests with `npm test` and validate the production bundle with `npm run build`.

## Deploy on Vercel

1. Push to GitHub (`.env` is git-ignored).
2. Vercel → **Add New → Project** → import the repo.
3. Environment Variables: `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_EMAIL`, and `NEXT_PUBLIC_SITE_URL` set to the canonical production origin.
4. **Deploy**. Later changes: `git push` and Vercel redeploys.

## Project structure

```
app/            pages + api routes (auth, passages, results, contact, admin/*)
components/     TypingTest, AdminPanel, AuthForm, ContactForm, LogoutButton
lib/typing.js   text generators + TypingMaster-style scoring
lib/auth.js     JWT session helpers
lib/db.js       Postgres client (prepare: false for Supabase's pooler)
db/setup.sql    schema + sample passages
```

## Notes

- Tables are only reachable through the Next.js server with your database password; the SQL revokes access for Supabase's public API roles.
- The results API rejects impossible scores (gross WPM must match characters typed in the time used, max 250 WPM). Fake scores can be removed in **Admin → Users → Clear results**.
- Supabase free projects pause after a week with no activity; open the dashboard to restore.
- Sample passages are invented text; names, CNICs and figures are not real.
