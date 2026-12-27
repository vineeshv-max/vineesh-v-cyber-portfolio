# VINEESH V — B.E. Cyber Security Portfolio

A futuristic, cybersecurity-themed personal portfolio website and full-stack Certificate & Resume Vault built for **VINEESH V** using **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Supabase-ready persistence**.

## Key Features

- **Real Document-Backed Content**: Every detail is extracted verbatim from Vineesh V's uploaded resume PDF (`Resume VINEESHV.pdf`), 2 professional photographs, and 7 individual certificates (including QR-decoded verification URLs for NPTEL, UniAthena/CIQ, SmartED Innovations, and Credly/MongoDB).
- **Signature Cybersecurity Mouse Tracking**: Smooth `requestAnimationFrame`-based custom cursor featuring a digital shield, rotating radar sweep, particle trail, subtle cursor-reactive dot grid, and dynamic hover states (`TARGET` reticle on projects, `SCAN` beam on certificates, diamond lock on buttons). Disabled automatically on touch devices and respects `prefers-reduced-motion`.
- **Certificate Vault**: Equal-dimension floating glassmorphism cards (3 cols desktop / 2 tablet / 1 mobile) with category filters, year filter, search, full-screen preview modal, download, and **Verify Credential** buttons shown strictly when a real verification URL exists.
- **MY CERTIFICATE MANAGER (Admin)**: Upload new PDF/PNG/JPG/WEBP certificates, automatically extract embedded PDF text and QR verification URLs, review suggested metadata & category, edit/replace/delete certificates.
- **RESUME MANAGEMENT (Admin)**: Upload/replace resume PDFs, extract summary/contact/skills preview, approve before publishing, download active PDF via `/api/resume/download`.
- **Secure Admin Dashboard (`/admin`)**: Signed HttpOnly cookie session auth (`scrypt` + HMAC-SHA256) with CRUD across Profile, Social Links, Resume, Certificates, Skills, Projects, Education, Experience, Achievements, and Contact Messages.
- **Dual-Mode Persistence**: Works out of the box locally with atomic JSON storage (`data/portfolio.db.json`) + `public/uploads/`, and seamlessly switches to **Supabase Postgres + Storage** when configured.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure:
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH` using `scrypt:<salt>:<hash>`)
   - `SESSION_SECRET` (random 32+ byte secret)
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Visit `http://localhost:3000` (public portfolio) and `http://localhost:3000/admin` (private admin dashboard).

## Deploying to Vercel + Supabase

1. Run `supabase/schema.sql` inside your Supabase SQL Editor (creates tables, RLS policies, and the `portfolio-vault` storage bucket).
2. Add environment variables in Vercel Project Settings:
   - `NEXT_PUBLIC_SITE_URL`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD_HASH` (recommended for production)
   - `SESSION_SECRET`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_STORAGE_BUCKET=portfolio-vault`
3. Deploy via Vercel CLI or GitHub integration.

## Security Notes

- Never prefix `ADMIN_PASSWORD`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, or `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`.
- Rotate the local development password in `.env.local` before deploying.
- Private API routes under `/api/admin/*` strictly validate the signed HttpOnly session cookie server-side.
