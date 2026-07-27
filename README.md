# Driftline

A Next.js + Supabase app for a battery-swap network. Real accounts, a shared
live station map, and per-user swap history.

## What's inside
- `app/` — pages (home, map, account, history) and the swap API route
- `lib/supabase.js` — Supabase client
- `supabase-schema.sql` — run this once in Supabase to create your tables
- `.env.local.example` — copy to `.env.local` and fill in your Supabase keys

## Setup steps
1. Create a free project at supabase.com
2. In the Supabase dashboard, open the SQL editor and run everything in `supabase-schema.sql`
3. In Supabase, go to Project settings → API, copy the Project URL and the anon public key
4. Copy `.env.local.example` to `.env.local` and paste those two values in
5. Run `npm install` then `npm run dev` to test locally at localhost:3000
6. Push this project to a GitHub repo
7. Import that repo in Vercel, add the same two environment variables there, and deploy
