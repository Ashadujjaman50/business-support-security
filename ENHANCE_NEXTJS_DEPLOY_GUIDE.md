# Next.js App Deployment Guide — hosting.com Shared Hosting Pro (Enhance + LiteSpeed)

এই নোটটি ভবিষ্যতে যেকোনো **Next.js (App Router / SSR)** প্রজেক্ট **hosting.com Shared Hosting Pro (Enhance Control Panel + LiteSpeed)**-এর Staging বা Live সার্ভারে দ্রুত ও নির্ভুলভাবে ডিপ্লয় করার জন্য।

---

## ১. প্রজেক্টে যে ফাইলগুলো প্রস্তুত করতে হবে

### ক) `server.js` (প্রজেক্টের root ফোল্ডারে)
Enhance-এর Node.js worker `0.0.0.0` ও নির্দিষ্ট পোর্টে (যেমন `3000`) লিসেন করতে হয়।

```js
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { createServer } = require('http');
const { parse } = require('url');

const dev = process.env.NODE_ENV === 'development';
const hostname = process.env.HOSTNAME || '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

// Auto-install dependencies if node_modules/next is missing
if (!fs.existsSync(path.join(__dirname, 'node_modules', 'next'))) {
  console.log('> node_modules/next missing — running npm install...');
  execSync('npm install --no-audit --no-fund', { stdio: 'inherit', cwd: __dirname });
}

const next = require('next');

const app = next({
  dev,
  dir: __dirname,
  hostname,
  port,
});
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    createServer(async (req, res) => {
      try {
        const parsedUrl = parse(req.url || '/', true);
        await handle(req, res, parsedUrl);
      } catch (err) {
        console.error('Error occurred handling', req.url, err);
        res.statusCode = 500;
        res.end('Internal Server Error');
      }
    }).listen(port, hostname, (err) => {
      if (err) throw err;
      console.log(`> Server ready on http://${hostname}:${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start Next.js server:', err);
    process.exit(1);
  });
```

### খ) `package.json`
`"start"` স্ক্রিপ্টটি `node server.js` সেট করুন:

```json
"scripts": {
  "dev": "next dev --port 3000",
  "build": "next build",
  "start": "node server.js"
}
```

### গ) `next.config.ts` (লো-মেমোরি / ফাস্ট বিল্ড অপটিমাইজেশন)
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    workerThreads: false,
    cpus: 1,
  },
};

export default nextConfig;
```

### ঘ) `.gitignore` (খুবই গুরুত্বপূর্ণ!)
Enhance-এর worker startup-এ `next build` রান করলে সেটি ক্র্যাশ করে (503 দেয়)। তাই **লোকালি প্রোডাকশন বিল্ড করে `.next` ফোল্ডারটি (শুধু `.next/cache/` ও `.next/trace` বাদে) GitHub-এ push করতে হবে**:

```gitignore
node_modules/
.next/cache/
.next/trace
out/
.env.local
```

> **সতর্কতা:** কখনোই `.env.local` কমিট করবেন না। আর লোকালি `npm run dev` চালু থাকলে সেটি বন্ধ করে ক্লিন `npm run build` চালিয়ে তারপর GitHub-এ push করবেন।

---

## ২. লোকালি ক্লিন বিল্ড ও GitHub Push

প্রতিবার নতুন আপডেট লাইভ করার আগে লোকাল পিসিতে এই কমান্ডগুলো চালান:

```powershell
# ১) dev server চালু থাকলে বন্ধ করুন
# ২) পুরনো .next মুছে ফ্রেশ production build তৈরি করুন
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
npm run build

# ৩) GitHub-এ push করুন
git add -A
git commit -m "build: update production build"
git push origin main
```

---

## ৩. Enhance Control Panel (hosting.com) সেটআপ

### ধাপ ১: GitHub Connect & Deploy
1. Enhance Panel → আপনার Website → **GitHub** ট্যাবে যান।
2. আপনার GitHub Repository এবং `main` ব্রাঞ্চ কানেক্ট করুন।
3. **Auto deploy when pushed to GitHub** চালু (ON) রাখুন।

### ধাপ ২: Worker Process কনফিগারেশন
**Advanced → Worker processes** (বা GitHub deploy পেজের **Worker processes**)-এ গিয়ে নিচের মতো সেট করুন:
- **App type:** `Node.js`
- **Node.js version:** `20.x` বা `22.x` (যেমন `22.24.0`)
- **Startup command:** `npm start`
- **Working directory:** `deploys/current`
- **Start mode:** `Automatic`

### ধাপ ৩: HTTP Proxy চালু করুন (না করলে 404 আসবে!)
1. Worker process-এর **`PROXY STATUS`**-এর ডান পাশের **পেন্সিল (✎)** আইকনে ক্লিক করুন।
2. **HTTP proxy:** `ON` করুন।
3. **Path:** খালি রাখুন (`/` — পুরো ওয়েবসাইট প্রক্সি করার জন্য)।
4. **Port:** `3000` দিন (`server.js` যে পোর্টে লিসেন করছে)।
5. **Save** ক্লিক করুন।
6. প্রথমবার Proxy চালু করার পর Website Overview পেজ থেকে একবার **Restart container** ক্লিক করুন।

### ধাপ ৪: Environment Variables যোগ করুন
1. Worker process পেজে **`ENVIRONMENT VARIABLES → Add`** ক্লিক করুন।
2. আপনার লোকাল `.env.local`-এর প্রতিটি `KEY=VALUE` যোগ করুন (যেমন `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_FIREBASE_*`)।
3. সেভ করার পর প্রয়োজনে **GitHub deploy → Deploy now** ক্লিক করুন।

---

## ৪. Firebase / Auth ও সিকিউরিটি চেকলিস্ট
1. **Google / Firebase Login-এর জন্য:** Firebase Console → **Authentication → Settings → Authorized domains**-এ আপনার Staging/Live ডোমেইন (যেমন `akkhor.bom1.mystaging.site`) যোগ করুন।
2. **GitHub Secret Alert (`Google API Key`):** `.next` push করার পর GitHub যদি `NEXT_PUBLIC_FIREBASE_API_KEY` নিয়ে অ্যালার্ট দেয়, ভয়ের কিছু নেই—Firebase Web API Key ব্রাউজারে পাবলিকই থাকে। তবে রেপোটি **Private** রাখুন এবং Google Cloud Console → **Credentials**-এ API Key-এর **HTTP referrer restriction** হিসেবে শুধু আপনার ডোমেইনগুলো দিয়ে রাখুন।

---

## ৫. সাধারণ সমস্যা ও দ্রুত সমাধান (Troubleshooting)

| সমস্যা | মূল কারণ | সমাধান |
|---|---|---|
| **LiteSpeed 404 Not Found** | Worker process-এ **HTTP Proxy** বন্ধ আছে অথবা container restart হয়নি | `PROXY STATUS` → HTTP Proxy **ON** করুন (`Path: খালি`, `Port: 3000`) → Save → **Restart container** |
| **503 Service Unavailable** | `.next` বিল্ড ফোল্ডার নেই, তাই `server.js` চালু হতে পারছে না বা build ক্র্যাশ করছে | লোকালি `npm run build` করে `.next` (cache বাদে) GitHub-এ push করুন এবং `View logs` চেক করুন |
| **Google Login কাজ করছে না** | Staging ডোমেইন Firebase-এ অনুমোদিত নয় | Firebase Console → Authorized domains-এ ডোমেইন যুক্ত করুন |
| **API / Env কাজ করছে না** | `NEXT_PUBLIC_*` ভেরিয়েবল বিল্ডের সময় ছিল না | লোকাল `.env.local`-এ সঠিক মান রেখে `npm run build` করে push করুন এবং Enhance-এর Environment Variables-এও যোগ করুন |
