# Mission CMA — Study Portal

Mission CMA is an independent study portal for Cost and Management Accountancy (CMA) aspirants across **Foundation**, **Intermediate**, and **Final** levels. Built with Vite, React, Tailwind CSS, Lenis smooth scroll, Motion 3D scroll reveal, Cloudflare Pages Functions, Cloudflare D1, and Cloudflare R2.

> **Disclaimer:** Mission CMA is an independent study portal, not the official website of the Institute of Cost Accountants of India.

---

## Project Structure

- `/src` — React frontend (Pages: Home with 3D Portal Gate Reveal, `/library` PDF Explorer, `/admin` Upload & Catalog Manager)
- `/functions` — Cloudflare Pages Functions backend (`/api/auth/*`, `/api/materials/*`, `/api/icmai-news`, `/api/contact`)
- `/public/logo.png` — Brand crest used in navbar, 3D portal gate, favicon, footer, and Open Graph cards (replace this file to swap your logo everywhere)
- `/public/images/*.webp` — Optimized WebP illustrations (see `/public/images/PROMPTS.md` for regeneration prompts)
- `/schema.sql` — Cloudflare D1 SQL table definitions (`materials`, `inquiries`)
- `/wrangler.toml` — Cloudflare Pages configuration (`dist` output directory)
- `/.node-version` & `/.nvmrc` — Pins Node 22 on Cloudflare Pages (required by Vite 8)
- **Admin Help**: `cmahustle17@gmail.com`

---

## Local Development

```bash
npm install
npm run dev
```

In local Vite development mode, a built-in dev API middleware simulates D1 and R2 in memory and fetches live ICMAI updates so you can preview the library, PDF viewer, mock tests, and `/admin` workflow immediately.

---

## Step-by-Step Deployment (GitHub + Cloudflare Pages)

### 1. Push Code to GitHub

1. Push the updated files (make sure `.node-version`, `.nvmrc`, `wrangler.toml`, `functions/`, and `src/` are included, and do not commit `bun.lock`) to your GitHub repository (`main` branch).

### 2. Deploy on Cloudflare Pages (First Build)

1. Open **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your `mission-cma` GitHub repository.
3. Configure build settings:
   - **Framework preset**: `Vite` (or `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Click **Save and Deploy**. (Cloudflare Pages automatically serves `index.html` for `/library` and `/admin` SPA routes and builds `/functions` automatically.)

### 3. Create D1 Database & R2 Bucket in Cloudflare

In **Cloudflare Dashboard** (or via CLI):

- **D1 SQL Database**: Go to **Storage & Databases** → **D1 SQL Database** → **Create** → name it `mission-cma-db`.
  - Open the `mission-cma-db` **Console** tab and run the SQL from `/schema.sql` (or run `npx wrangler d1 execute mission-cma-db --remote --file=./schema.sql`).
- **R2 Object Storage**: Go to **R2 Object Storage** → **Create bucket** → name it `mission-cma-pdfs`.

### 4. Bind D1, R2, and Environment Variables in Cloudflare Pages

Go to your Pages project → **Settings**:

1. **Functions** → **Bindings** → **Add**:
   - **D1 database**: Variable name `DB` → select `mission-cma-db` (add for both **Production** and **Preview**).
   - **R2 bucket**: Variable name `BUCKET` → select `mission-cma-pdfs` (add for both **Production** and **Preview**).
2. **Environment variables** → **Add** (type: **Secret**):
   - `ADMIN_PASSWORD`: Your chosen password for `/admin` login.
   - `SESSION_SECRET`: A strong random 32+ character string used to sign `HttpOnly` session cookies.
3. Go to **Deployments** → **Retry deployment** on the latest build so the new bindings and secrets take effect.

---

## Replacing Your Logo & Regenerating Images

- **Logo**: Replace `/public/logo.png` with your PNG logo (recommended square `512x512` PNG). It automatically updates the navbar, 3D portal cover, favicon, footer, and social share tags.
- **Images**: All images in `/public/images/` are WebP files. Their exact AI generation prompts and alt text are documented in `/public/images/PROMPTS.md`.
