# Website Development Plan — Business Support and Security

> **Project:** Business Support and Security — Saudi Arabia Company Formation & Consultancy Platform  
> **Location:** Al Futah, Riyadh, Saudi Arabia  
> **Tech Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · PostgreSQL (Data Access Layer: TBD)  
> **Languages:** English (`en`) · Hindi (`hi`) · Urdu (`ur` with full RTL support)  
> **Core Principle:** Built as a clean, modular, CMS-driven platform so routine updates never require a developer, and future expansion into a full Business Consultancy Platform requires zero rewrite.

---

## 1. Current Progress vs. Target Platform

| Area | Current Status | Next Milestone |
| :--- | :--- | :--- |
| Next.js + TypeScript + Tailwind CSS Foundation | **Completed** (`D:\Node JS\business-support-security`) | Add modular backend & CMS layers |
| Multilingual UI (`EN` / `HI` / `UR` + RTL) | **Completed** (static dictionary) | Connect to PostgreSQL CMS translations |
| Core Pages (`/`, `/services`, `/process`, `/about`, `/contact`) | **Completed** | Add `/blog`, `/book`, `/p/[slug]`, and Testimonials |
| WhatsApp & Quote Form | **Completed** (client-side + WhatsApp) | Persist leads to PostgreSQL + Admin Leads panel |
| PostgreSQL Database & Backend API | **Planned** | Phase 1 |
| Custom Admin Dashboard (`/admin`) | **Planned** | Phase 2–3 |
| Online Appointment Booking & Live Chat | **Planned** | Phase 4 |
| SEO, GA4, GTM, Meta Pixel & Conversion Tracking | **Planned** | Phase 5 |
| Security Hardening, Auto Backups & Handover Docs | **Planned** | Phase 6 |

---

## 2. Technology & Architecture Blueprint

### 2.1 Core Stack (Clean, Maintainable & Portable)
- **Framework:** Next.js (App Router) + React + TypeScript (strict typing)
- **Styling:** Tailwind CSS with centralized design tokens (Navy `#0B1F4D`, Crimson `#C81E3A`, clean corporate typography with `Plus Jakarta Sans`, `Noto Sans Devanagari`, and `Noto Sans Arabic`)
- **Database:** **PostgreSQL** (standard SQL, portable across any cloud provider or self-hosted VPS)
- **Data Access Layer (TBD):** To be finalized before Phase 1 — options include **Prisma ORM**, **Drizzle ORM**, **Supabase Client**, or **standard `pg` (SQL)**, kept behind a clean repository/service layer so the app stays easy to maintain and migrate.
- **Validation:** `zod` for all API requests and form submissions
- **Authentication:** Auth.js / NextAuth (Credentials + encrypted HTTP-only session cookies, bcrypt/argon2 password hashing, role-based access: `SUPER_ADMIN`, `EDITOR`)
- **Media Storage:** S3-compatible object storage (Cloudflare R2 / AWS S3 / Supabase Storage) for banners, hero images, blog thumbnails, and service icons
- **Version Control:** Clean Git history hosted in the **client's own GitHub repository**

### 2.2 Modular Folder Structure (Developer-Friendly)
```text
src/
├── app/
│   ├── (public)/          # Home, Services, Process, About, Contact, Blog, Booking, Dynamic Landing Pages
│   ├── admin/             # Protected Admin CMS Dashboard
│   ├── api/               # Versioned REST/Webhook API (/api/v1/...) for CMS, Leads, Booking, CRM, AI
│   ├── sitemap.ts         # Dynamic XML Sitemap
│   └── robots.ts          # Dynamic Robots.txt
├── components/            # Reusable UI, Header, Footer, Forms, Booking, Chat
├── lib/                   # DB client, Auth, i18n, Analytics, Security helpers
└── modules/               # Plug-in ready modules (CRM sync, WhatsApp Automation, AI Chatbot)
```

---

## 3. PostgreSQL Database Schema Plan

Core tables designed for multilingual content (`en`, `hi`, `ur`), CMS flexibility, and future CRM/AI integration:

1. **`User`** — Admin/Editor accounts (`id`, `name`, `email`, `passwordHash`, `role`, `isActive`, `lastLoginAt`)
2. **`Service`** — Consultancy services (`id`, `slug`, `category`, `sortOrder`, `isPublished`, `timeline`, `authorities[]`, multilingual `title`, `shortDesc`, `fullDesc`, `bullets`, `seoMeta`)
3. **`Page`** — Dynamic Pages & Ad Landing Pages (`id`, `slug`, `isPublished`, `template`, multilingual `title`, `heroData`, `sectionsJson`, `seoMeta`)
4. **`Post`** — Blog & News articles (`id`, `slug`, `category`, `coverImage`, `isPublished`, `publishedAt`, multilingual `title`, `excerpt`, `content`, `seoMeta`)
5. **`Faq`** — Frequently Asked Questions (`id`, `category`, `sortOrder`, `isPublished`, multilingual `question`, `answer`)
6. **`Testimonial`** — Client reviews (`id`, `clientName`, `companyOrCountry`, `rating`, `avatarUrl`, `isFeatured`, `isPublished`, multilingual `quote`)
7. **`Lead`** — Contact & Quote Form inquiries (`id`, `name`, `phone`, `email`, `nationality`, `service`, `message`, `sourcePage`, `utmParams`, `status`, `notes`, `createdAt`)
8. **`Appointment`** — Online Consultation Bookings (`id`, `clientName`, `phone`, `email`, `service`, `preferredDate`, `preferredSlot`, `timezone`, `meetingType`, `status`, `notes`)
9. **`SiteSetting`** — Global no-code configuration (`heroBanner`, `officeAddress`, `phone`, `whatsapp`, `email`, `socialLinks`, `ga4Id`, `gtmId`, `metaPixelId`, `searchConsoleTag`, `liveChatConfig`)
10. **`MediaAsset`** — Uploaded images/banners library (`id`, `url`, `altText`, `folder`, `mimeType`, `sizeBytes`)

---

## 4. Custom Admin Dashboard (CMS) — `/admin`

Designed so the business owner or staff can manage everything without touching code:

- **Secure Admin Login:** Protected `/admin/login` with hashed passwords, rate-limited login attempts, and session expiry.
- **Dashboard Overview:** Quick stats for new leads, upcoming appointments, published services, blog posts, and recent inquiries.
- **Services Manager:** Add, edit, reorder, publish/unpublish, or delete services (in English, Hindi, and Urdu).
- **Dynamic Page & Landing Page Builder:** Create custom pages and campaign landing pages (e.g., `/p/misa-license-offer`) using modular sections (Hero, Features, Comparison, FAQ, Quote Form).
- **Banners, Images & Content Editor:** Replace homepage hero visuals, office photos, logos, headlines, and contact details directly from the Media & Settings panel.
- **Blog, News & FAQ Manager:** Create and manage articles, company updates, and FAQs with SEO title/description fields.
- **Testimonials Manager:** Add, approve, feature, or remove customer reviews.
- **Leads & Appointments Inbox:** View all Contact/Quote inquiries and Online Bookings, update lead status (`New` -> `Contacted` -> `In Progress` -> `Closed`), add internal notes, click-to-reply on WhatsApp, and export CSV.
- **Marketing & Integrations Settings:** Paste/update Google Analytics 4 ID, Google Tag Manager ID, Meta Pixel ID, Search Console verification code, and Live Chat widget ID directly from Admin.

---

## 5. Website Features Checklist

- [x] **Multilingual Support:** English, Hindi (`हिन्दी`), and Urdu (`اردو` with full RTL layout mirroring)
- [x] **Responsive Design:** Mobile, Tablet, and Desktop optimized
- [x] **WhatsApp Integration:** Floating WhatsApp quick-chat + per-service inquiry buttons + form-to-WhatsApp bridge
- [x] **Contact & Quote Inquiry Form:** Captures leads and stores them in PostgreSQL + sends instant notification
- [ ] **Online Appointment Booking:** Dedicated booking flow (`/book`) with date & time-slot picker, Riyadh timezone clarity, instant confirmation, and Admin calendar management
- [ ] **Live Chat Integration:** Configurable live chat widget (e.g., Tawk.to / Crisp / custom AI-ready chat drawer) manageable via Admin settings
- [ ] **Testimonials & Customer Reviews:** Verified client stories section on Home & Services pages, managed via Admin CMS
- [ ] **Blog & News Section:** SEO-optimized `/blog` and `/blog/[slug]` pages

---

## 6. SEO & Digital Marketing Plan

1. **On-Page & Technical SEO:**
   - Dynamic `title`, `description`, Open Graph, and Twitter cards per page/service/blog
   - Structured data (`JSON-LD`) for `LocalBusiness`, `ProfessionalService`, `FAQPage`, and `Article`
   - Clean semantic headings, image `alt` tags, canonical URLs, and multilingual metadata
2. **Search Engine Discovery:**
   - Automated `sitemap.xml` (`src/app/sitemap.ts`) dynamically listing all services, blog posts, and CMS pages
   - Dynamic `robots.txt` (`src/app/robots.ts`) blocking `/admin` and `/api` from indexing
   - Google Search Console domain/HTML tag verification
3. **Analytics & Ad Conversion Tracking:**
   - **Google Tag Manager (GTM)** container integration
   - **Google Analytics 4 (GA4)** pageview & event tracking
   - **Meta Pixel** integration
   - **Conversion Events** for Google Ads & Meta Ads:
     - `generate_lead` / `Lead` on Quote/Contact form submission
     - `schedule_appointment` / `Schedule` on Online Booking confirmation
     - `whatsapp_click` on WhatsApp CTA clicks
4. **Performance:**
   - Next.js Image Optimization (`next/image`), optimized web fonts, server-side rendering/caching for fast Core Web Vitals scores.

---

## 7. Security, Ownership & Portable Hosting Plan

### 7.1 Recommended Hosting Plan (With Zero Vendor Lock-In)
To keep launch fast while guaranteeing the ability to move to any other hosting provider later:

- **Option A — Managed Cloud (Fastest Launch, Zero Server Maintenance):**
  - **App:** Vercel (or Railway / Render)
  - **Database:** Managed PostgreSQL (Neon, Supabase, or Railway Postgres)
  - **Media Storage:** S3-compatible object storage (Cloudflare R2 or AWS S3)
  - **DNS & SSL:** Cloudflare (free SSL, DDoS protection, instant DNS switching when moving hosts)
- **Option B — Single VPS / Self-Hosted (Predictable Flat Cost, Full Server Control):**
  - **Server:** VPS (Hostinger KVM, DigitalOcean, or Hetzner) running Docker + Nginx/Caddy (auto HTTPS)
  - **App + Database:** Next.js container + PostgreSQL container (or managed Postgres) with automated daily backups to external storage

### 7.2 Portability Rules (So Moving to Another Host Later Is Easy)
- **Standard Next.js Build:** No platform-locked proprietary APIs or vendor-specific runtime features; supports both cloud platforms and `output: "standalone"` Docker deployment.
- **Standard PostgreSQL:** Uses standard SQL/PostgreSQL so full database export/import works anywhere via `pg_dump` and `pg_restore`.
- **S3-Compatible Storage Abstraction:** Media uploads use the standard S3 API, allowing switching between Cloudflare R2, AWS S3, DigitalOcean Spaces, or MinIO by updating `.env` credentials only.
- **Environment-Driven Config:** All URLs, API keys, DB connection strings, and secrets live strictly in `.env` (documented in `.env.example`).
- **Simple Migration Checklist (3 Steps):**
  1. Clone the client's GitHub repo on the new host (or deploy the Docker image)
  2. Export PostgreSQL via `pg_dump` and restore on the new host via `pg_restore`
  3. Set `.env` variables and point the domain DNS to the new host (zero code rewrite)

### 7.3 Ownership & Security Protection
- **100% Client Ownership:** Domain registrar, hosting account, PostgreSQL database, and GitHub repository owned directly by the client.
- **SSL & Transport Security:** Forced HTTPS with automatic SSL certificates.
- **Application Protection:**
  - Security headers (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`)
  - API rate limiting on `/api/auth`, `/api/leads`, and `/api/appointments`
  - Strict server-side input validation (`zod`) and parameterized SQL queries (prevents SQL injection)
  - All API keys, DB URLs, and secrets stored strictly in environment variables (never committed to Git)
- **Automated Backups & Restore:**
  - Scheduled daily automated PostgreSQL backups + documented `pg_dump` / `pg_restore` scripts
  - One-click JSON/CSV export for leads and content

---

## 8. Future Expansion Architecture

Built so new capabilities plug in cleanly without rebuilding the site:

- **New Business Modules:** Isolated under `src/modules/` (e.g., Client Document Portal, Invoice Tracker, Visa Status Checker).
- **AI Chatbot Ready:** Dedicated `/api/v1/chat` endpoint and knowledge-base export from Services/FAQs so an AI assistant (Gemini / OpenAI) can answer client questions in EN/HI/UR and capture leads.
- **WhatsApp Automation Ready:** Webhook-ready lead events (`/api/v1/webhooks`) compatible with WhatsApp Business Cloud API, n8n, or Zapier for instant automated replies and appointment reminders.
- **CRM Integration Ready:** Standardized lead payload and outbound webhook triggers ready for HubSpot, Zoho CRM, Salesforce, or Odoo.

---

## 9. Phased Execution Roadmap

### Phase 1 — Backend, Database & Authentication
- Finalize PostgreSQL Data Access Layer (ORM/SQL choice), create schema & initial seed (migrating existing 6 services, FAQs, and site settings into DB)
- Implement secure Admin authentication (`/admin/login`) & middleware protection
- Build REST/Server Action APIs with Zod validation

### Phase 2 — Admin Dashboard Core CMS (`/admin`)
- Dashboard overview + Services CRUD (EN / HI / UR)
- Media & Banner upload manager (S3/R2 storage)
- Site Settings editor (contact info, hero content, social links)

### Phase 3 — Dynamic Content Modules
- Dynamic Page & Ad Landing Page builder (`/p/[slug]`)
- Blog, News & FAQ CMS (`/blog`, `/blog/[slug]`)
- Testimonials & Customer Reviews manager + homepage showcase

### Phase 4 — Lead Generation & Interactive Features
- Connect Contact & Quote Form to PostgreSQL `Lead` table + Admin Leads inbox
- Build Online Appointment Booking system (`/book`) + Admin Appointments manager
- Integrate configurable Live Chat widget

### Phase 5 — SEO, Analytics & Conversion Tracking
- Implement dynamic `sitemap.xml`, `robots.txt`, JSON-LD schemas, and per-page SEO meta
- Wire GTM, GA4, Meta Pixel, Google Search Console, and Google/Meta Ads conversion events
- Performance & Lighthouse optimization

### Phase 6 — Security, Deployment, Training & Handover
- Security headers, rate limiting, automated DB backup setup, and SSL verification
- Push clean codebase to client's GitHub repository and deploy on client's hosting/domain
- Conduct Admin Panel training & deliver full handover package

---

## 10. Maintenance, Handover & Cost Transparency

### Handover Package
1. **GitHub Repository Transfer:** Complete, documented Next.js + TypeScript source code under client ownership.
2. **Database & Backup Kit:** Initial PostgreSQL backup, schema documentation, and backup/restore instructions.
3. **Admin Training:** Step-by-step live walkthrough + short video/PDF manual covering Services, Pages, Blogs, Banners, Leads, Bookings, and Marketing tags.
4. **Developer Handover Guide:** `README.md`, `.env.example`, architecture overview, and deployment guide so any future developer can onboard quickly.

### Estimated Third-Party / Annual Operating Costs (Client-Owned Accounts)
| Item | Recommended Provider Options | Typical Cost |
| :--- | :--- | :--- |
| Domain Name (`.com`) | Namecheap / Cloudflare / GoDaddy | ~$10–$15 / year |
| Web Hosting (Next.js) | Vercel Pro or VPS (DigitalOcean / Hostinger) | Free tier to ~$20 / month |
| PostgreSQL Database | Neon / Supabase / Managed Postgres | Free tier to ~$19–$25 / month |
| Media Storage (Images) | Cloudflare R2 / AWS S3 | Free tier (up to 10 GB) / pay-as-you-go |
| SSL Certificate | Let's Encrypt / Cloudflare / Vercel | Free |
| Live Chat Widget | Tawk.to (Free) / Crisp (Free–Paid) | Free to ~$25 / month |
| Analytics & Pixels | GA4, GTM, Search Console, Meta Pixel | Free |
| Future Add-ons (Optional) | WhatsApp Cloud API / AI API / CRM | Usage-based when activated |
