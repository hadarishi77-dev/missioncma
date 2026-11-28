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
- `/.node-version` & `/.nvmrc` — Pins Node 22 on Cloudflare Pages (required by Vite 8)
- **Admin Help**: `cmahustle17@gmail.com`

---

## Local Development

```bash
npm install
npm run dev
```

In local Vite development mode, a built-in dev API middleware simulates D1 and storage in memory and fetches live ICMAI updates so you can preview the library, PDF viewer, mock tests, and `/admin` workflow immediately.

---

## Step-by-Step Deployment (GitHub + Cloudflare Pages — Zero Card Required)

### 1. Push Code to GitHub

Push the files (with `.node-version`, `.nvmrc`, `functions/`, `src/`, and without `bun.lock` or `wrangler.toml`) to your GitHub repository (`main` branch).

### 2. Deploy on Cloudflare Pages

1. Open **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your `missioncma` GitHub repository.
3. Configure build settings:
   - **Framework preset**: `Vite` (or `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Click **Save and Deploy**.

### 3. Create & Bind D1 Database (Free, No Card Needed)

1. Go to **Storage & Databases** → **D1 SQL Database** → **Create** → name it `mission-cma`.
2. Open the **Console** tab and run the SQL from `/schema.sql`.
3. In your Pages project → **Settings** → **Bindings** → **+ Add** → **D1 database**:
   - Variable name: **`DB`** → select **`mission-cma`** (add for Production & Preview).

### 4. Configure PDF Storage (Choose GitHub — No Card Needed — OR R2)

**Option A: Free GitHub Storage (No Credit Card Required)**
1. Create a GitHub Fine-Grained Personal Access Token (`github.com/settings/personal-access-tokens/new`) limited to your `missioncma` repo with **Contents: Read and write** permission.
2. In Cloudflare Pages → **Settings** → **Variables and secrets**, add:
   - `GITHUB_TOKEN` (Secret): your GitHub token
   - `GITHUB_REPO` (Text): `hadarishi77-dev/missioncma`
   - *(PDFs are stored automatically in a dedicated `pdf-storage` branch with `[skip ci]` so uploads never trigger extra builds.)*

**Option B: Cloudflare R2**
- If you enable R2, bind your bucket as **`BUCKET`** in **Settings → Bindings**.

### 5. Set Admin Secrets & Redeploy

1. In **Settings** → **Variables and secrets**, add (type: **Secret**):
   - `ADMIN_PASSWORD`: Your chosen password for `/admin` login.
   - `SESSION_SECRET`: A strong random 32+ character string used to sign `HttpOnly` session cookies.
2. Go to **Deployments** → **Retry deployment** on the latest build so all bindings and secrets take effect.

---

## Replacing Your Logo & Regenerating Images

- **Logo**: Replace `/public/logo.png` with your PNG logo (recommended square `512x512` PNG). It automatically updates the navbar, 3D portal cover, favicon, footer, and social share tags.
- **Images**: All images in `/public/images/` are WebP files. Their exact AI generation prompts and alt text are documented in `/public/images/PROMPTS.md`.
