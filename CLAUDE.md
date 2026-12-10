# MAS TECH website

## Language & workflow
- The user speaks Egyptian Arabic: always reply in Egyptian Arabic. Code, commands and commit messages stay in English.
- Explain every change simply before doing it. Ask before big changes.
- NEVER commit or push without the user's explicit OK. Use clear messages (feat:/fix:/style:/refactor:/chore:).
- Never ask for passwords; the user signs in to accounts themselves.

## Project
- Portfolio site for an air-conditioning / contracting company with TWO brands on ONE page:
  MAS TECH and ELALAMIA (spelled exactly like this). A switcher at the top flips between them.
- Defaults (chosen by the user, keep them): the site opens on ELALAMIA (unless `?c=mastech`) in the light theme.
- Bilingual Arabic + English (RTL/LTR toggle), dark/light mode saved in localStorage.
- Stack: Vite + React, plain CSS. App lives in `web/`.
- All content: `web/src/data/companies.js` — every text is `{ ar, en }`. UI strings: `web/src/i18n.js`.
- Logos: `web/public/logos/`, favicons `web/public/favicon-<id>.png`, link preview `web/public/og-image.jpg`.

## Deploy
- Cloudflare Workers (static assets), auto-deploys on every push to GitHub.
- Live: https://mas-tech.zidan306090713.workers.dev — config `web/wrangler.jsonc` (assets ./dist, SPA).
- Run locally: `cd web && npm run dev` then open the forwarded port from the Codespace Ports tab.

## Current goal: admin dashboard
- Backend: Supabase (NEW project, separate from the user's other project Taskaya).
- ONE admin account only (Supabase Auth email/password, created by the user).
- Route `/admin`, Arabic interface for the company owner; every text field has an Arabic and an English input.
- Admin can edit: company texts + contact info + social links, services, projects + photos (Supabase Storage).
- Public site reads from Supabase; `companies.js` stays as FALLBACK if Supabase fails or is paused.
- Security: RLS on all tables — public read, only the admin can write.
  Only the anon key goes in the frontend (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` in `web/.env`, never committed).
  NEVER put the service_role key in the code.
- Phases: 1) Supabase tables + storage + RLS  2) site reads Supabase with fallback  3) /admin  4) env vars on Cloudflare + test live.
  Do one phase at a time and let the user test before moving on.
