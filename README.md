# Business Support and Security — Website & Consultancy Platform

Official web platform for **Business Support and Security** (Al Futah, Riyadh, Saudi Arabia) — built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **PostgreSQL**.

## Key Capabilities

- **Multilingual (EN / HI / UR + RTL):** Full support for English, Hindi (`हिन्दी`), and Urdu (`اردو` with automatic RTL mirroring).
- **Custom Admin Dashboard (`/admin`):** Manage Services, Dynamic Landing Pages (`/p/[slug]`), Blog & News (`/blog/[slug]`), FAQs, Testimonials, Banners/Media, Leads Inbox, Online Appointments, Marketing Pixels (GA4, GTM, Meta Pixel, Google Ads, Search Console), Live Chat, and JSON Database Backups — with zero code changes needed.
- **Online Appointment Booking (`/book`):** Riyadh time-slot consultation booking with WhatsApp confirmation and Admin calendar management.
- **Lead Generation & CRM/Automation Ready:** Quote & Contact forms save directly to PostgreSQL and trigger signed outbound webhooks (`CRM_WEBHOOK_URL`, `WHATSAPP_WEBHOOK_URL`) plus conversion tracking events.
- **SEO & Analytics:** Dynamic `/sitemap.xml`, `/robots.txt`, JSON-LD `ProfessionalService` schema, OpenGraph tags, GA4, GTM, and Meta Pixel.
- **100% Portable Hosting:** Runs on Vercel + Neon/Supabase, Railway, or any VPS via included `Dockerfile` & `docker-compose.yml`.

---

## Local Development Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open:
- Public Website: `http://localhost:3000`
- Admin Dashboard: `http://localhost:3000/admin/login`

> **Zero-Config Local Database:** When `DATABASE_URL` is left empty in `.env.local`, the app automatically initializes an embedded local PostgreSQL engine in `.data/pgdata` and seeds default Services, FAQs, Blog Posts, Testimonials, Settings, and the Admin account.  
> **Production PostgreSQL:** Set `DATABASE_URL` in `.env` / hosting environment variables to connect to Neon, Supabase, Railway, AWS RDS, or Docker PostgreSQL.

### Default Seeded Admin Credentials (Development)
Defined in `.env.local` (change immediately in production!):
- **Email:** `admin@businesssupport.sa`
- **Password:** `ChangeMe123!`

---

## Project Structure

```text
├── db/
│   ├── schema.sql           # Standard PostgreSQL DDL (10 tables)
│   └── backup.sh            # pg_dump backup script for VPS/Linux
├── public/images/           # Brand logo, Riyadh skyline & advisory visuals
├── src/
│   ├── app/
│   │   ├── page.tsx         # Home page (Hero, Journey, Services, Comparison, Reviews, Quote)
│   │   ├── services/        # Services catalog with category filters
│   │   ├── process/         # 5-step Saudi company formation roadmap
│   │   ├── about/           # Riyadh advisory profile & values
│   │   ├── blog/            # Multilingual Insights & Articles (/blog & /blog/[slug])
│   │   ├── book/            # Online Appointment Booking
│   │   ├── contact/         # Contact page & FAQ accordion
│   │   ├── p/[slug]/        # CMS Dynamic Landing Pages
│   │   ├── admin/           # Protected Admin CMS Dashboard & /admin/login
│   │   ├── api/v1/          # Versioned REST API (Auth, CMS, Leads, Appointments, Media, Backup, Chat)
│   │   ├── sitemap.ts       # Dynamic XML Sitemap
│   │   └── robots.ts        # Dynamic Robots.txt
│   ├── components/          # Reusable UI, Header, Footer, Forms, LiveChatWidget, MarketingScripts
│   ├── lib/                 # DB connector, Seed, Auth, Validation, Storage, Webhooks, Analytics
│   └── modules/             # Reserved extension point for CRM, WhatsApp Automation, AI modules
├── Dockerfile               # Production container image
└── docker-compose.yml       # Full App + PostgreSQL 16 stack
```

---

## Deploying & Migrating to Another Host

1. **Push Code to Client GitHub Repository:**
   ```bash
   git remote add origin <CLIENT_GITHUB_REPO_URL>
   git push -u origin main
   ```
2. **Option A — Vercel + Managed PostgreSQL (Neon / Supabase):**
   - Import the GitHub repo in Vercel.
   - Set environment variables from `.env.example` (`DATABASE_URL`, `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL`, and optional `S3_*` vars for persistent cloud image uploads).
3. **Option B — Docker VPS (Hostinger / DigitalOcean / Hetzner / AWS):**
   - Copy repo to server, configure `.env`, and run `docker compose up -d --build`.
   - Point domain DNS (A record / Cloudflare SSL) to the VPS.
4. **Database Transfer Anytime:**
   - Use **Admin Dashboard → Backup & Restore** for one-click JSON export/import, or `pg_dump` / `pg_restore` for full PostgreSQL migration.
