# Admin CMS Operating Guide & Cost Overview

## 1. Accessing the Admin Panel
1. Go to `/admin/login` (or click **Admin CMS** in the website footer).
2. Sign in with your Admin email and password.
3. Bookmark `/admin` for daily use.

---

## 2. Managing Content Without a Developer

| Task | Where in Admin (`/admin`) | Notes |
| :--- | :--- | :--- |
| View & reply to Quote inquiries | **Leads & Inquiries** | Update status (`NEW` -> `CONTACTED` -> `CLOSED`), click **WhatsApp** to reply in 1 tap, or **Export CSV**. |
| Confirm booked consultations | **Appointments** | View date, Riyadh time slot, meeting type, and send WhatsApp confirmation. |
| Add / Edit / Delete Services | **Services** | Supports English, Hindi, and Urdu fields, timelines, authorities, and bullet points. |
| Create Ad Landing Pages | **Landing Pages** | Creates live pages at `/p/your-slug` for Google/Meta ad campaigns. |
| Publish Blog / News articles | **Blog & News** | Supports multilingual content and SEO summaries at `/blog/your-slug`. |
| Update FAQs & Reviews | **FAQs** / **Testimonials** | Immediately updates the Home & Contact pages. |
| Change Banners, Hero & Photos | **Media & Banners** -> **Settings & Pixels** | Upload image -> **Copy URL** -> paste into Hero/Advisory image fields and click **Save All Settings**. |
| Add GA4 / GTM / Meta Pixel / Ads | **Settings & Pixels** | Paste your `G-XXXX`, `GTM-XXXX`, Meta Pixel ID, Google Ads ID, or Live Chat ID and save. |
| Download / Restore Backup | **Backup & Restore** | Download full JSON snapshot anytime before major edits. |

---

## 3. Third-Party Services & Estimated Annual Costs (Client-Owned)

| Item | Recommended Providers | Typical Cost |
| :--- | :--- | :--- |
| Domain Name (`.com` / `.sa`) | Cloudflare / Namecheap / GoDaddy | ~$10–$15 / year (`.sa` ~$35–$50/yr) |
| Next.js Hosting | Vercel (Free–Pro) or VPS (Hostinger/DigitalOcean) | $0 – $20 / month |
| PostgreSQL Database | Neon / Supabase / Railway / Self-hosted Docker | $0 (Free tier) – $25 / month |
| Image Storage (Optional for Vercel) | Cloudflare R2 / AWS S3 | $0 (Free up to 10GB on R2) |
| SSL Certificate (HTTPS) | Cloudflare / Vercel / Let's Encrypt | Free |
| Live Chat Widget | Built-in Smart Assistant / Tawk.to (Free) / Crisp | Free – $25 / month |
| SEO & Analytics | Google Search Console, GA4, GTM, Meta Pixel | Free |
| Future AI / WhatsApp Cloud API | OpenAI/Gemini API, Meta WhatsApp Cloud API | Pay-as-you-go when enabled |
