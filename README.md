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
- `/wrangler.toml` — Cloudflare Pages, D1, and R2 configuration
- **Admin Help**: `cmahustle17@gmail.com`

---

## Local Development

```bash
npm install
npm run dev
```

In local Vite development mode, a built-in dev API middleware simulates D1 and R2 in memory so you can preview the library, PDF viewer, mock tests, and `/admin` workflow immediately.

---

## Step-by-Step Deployment (GitHub + Cloudflare Pages)

### 1. Push to GitHub

1. Create a new repository on GitHub (e.g. `mission-cma`).
2. Commit and push all files:
   ```bash
   git init
   git add .
   git commit -m "Initial Mission CMA portal"
   git branch -M main
   git remote add origin https://github.com/<your-username>/mission-cma.git
   git push -u origin main
   ```

### 2. Create Cloudflare D1 Database & Apply Schema

Install or use Wrangler (`npx wrangler`):

```bash
npx wrangler login
npx wrangler d1 create mission-cma-db
```

Copy the `database_id` printed in the terminal and paste it into `wrangler.toml` under `[[d1_databases]]`, then apply the schema to production:

```bash
npx wrangler d1 execute mission-cma-db --remote --file=./schema.sql
```

### 3. Create Cloudflare R2 Bucket

```bash
npx wrangler r2 bucket create mission-cma-pdfs
```

### 4. Deploy on Cloudflare Pages

1. Open the **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your `mission-cma` GitHub repository.
3. Configure build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Click **Save and Deploy**.

### 5. Bind D1, R2, and Environment Variables in Cloudflare Pages

After the first deployment, go to your Pages project → **Settings**:

1. **Bindings** → **Add**:
   - **D1 database**: Variable name `DB` → select `mission-cma-db` (set for both Production and Preview).
   - **R2 bucket**: Variable name `BUCKET` → select `mission-cma-pdfs` (set for both Production and Preview).
2. **Environment variables** → **Add** (encrypted / secret):
   - `ADMIN_PASSWORD`: Your chosen password for `/admin` login.
   - `SESSION_SECRET`: A strong random 32+ character string used to sign `HttpOnly` session cookies.
3. Trigger **Retry deployment** from the **Deployments** tab so the new bindings and secrets take effect.

---

## Replacing Your Logo & Regenerating Images

- **Logo**: Replace `/public/logo.png` with your PNG logo (recommended square `512x512` transparent PNG). It automatically updates the navbar, 3D book cover, favicon, footer, and social share tags.
- **Images**: All images in `/public/images/` are WebP files. Their exact AI generation prompts and alt text are documented in `/public/images/PROMPTS.md`.
