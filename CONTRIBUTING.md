# Contributing to RupeeRadar

Thank you for contributing to **RupeeRadar** — a privacy-first personal finance & net worth tracker for Indian investors.

## Local Setup

```bash
npm install
cp .env.example .env
# Fill in your Supabase project URL and anon key
npm run dev
```

## Guidelines

1. Branch from `main` (`feat/...`, `fix/...`, `docs/...`).
2. Never commit real `.env` files or Supabase credentials.
3. Run `npm run build` and `npm run lint` before opening a pull request.
4. Keep database schema changes synced with `RR---BACKEND/schema.sql` and preserve RLS policies.
