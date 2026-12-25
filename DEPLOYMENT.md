# Smart Decor — Vercel Production Deployment Checklist

## 1. Deployment Requirements
- **Framework**: Next.js 16 (App Router + `src/proxy.ts`)
- **Node.js**: `20.x` or `22.x` LTS (configured automatically by Vercel)
- **Build Command**: `npm run build`
- **Install Command**: `npm install`
- **Output Directory**: `.next` (default Next.js preset — do not override)
- **Supabase Project**: `suydcwdbgmtspqclnwqo` (`https://suydcwdbgmtspqclnwqo.supabase.co`)

---

## 2. Connect GitHub Repository
Repository: `https://github.com/riyasharavind-dev/Smart-Decor`

1. Verify `.gitignore` excludes `.env.local` and `.env*` (except `.env.example`). Never commit `.env.local`.
2. From `D:\IT\Website\Smart Decor`, initialize Git and push to GitHub:
   ```powershell
   Set-Location "D:\IT\Website\Smart Decor"
   git init
   git branch -M main
   git add .
   git status
   git commit -m "Prepare Smart Decor for Vercel production deployment"
   git remote add origin https://github.com/riyasharavind-dev/Smart-Decor.git
   git push -u origin main
   ```
3. Confirm in GitHub that `.env.local` is **not** present in the repository.

---

## 3. Vercel Project Setup
1. Sign in to **Vercel** and click **Add New → Project**.
2. Import `riyasharavind-dev/Smart-Decor` from GitHub.
3. Keep the **Next.js** framework preset (`npm run build`, default output).
4. Before clicking **Deploy**, add the **Environment Variables** below for **Production** (and **Preview** if desired).

---

## 4. Required Vercel Environment Variables

| Variable | Scope | Value |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview | `https://suydcwdbgmtspqclnwqo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Production, Preview | Your Supabase **Publishable key** (`sb_publishable_...`) from **Project Settings → API Keys** |
| `ADMIN_ALLOWED_EMAILS` | Production, Preview | `admin@smartdecor.com` (comma-separated if adding more admins) |

> **Security**: Never add `SUPABASE_SECRET_KEY` / `service_role` to Vercel unless a future server-only route explicitly requires it, and never prefix secret keys with `NEXT_PUBLIC_`.

---

## 5. Supabase Production Configuration
1. **Authentication → URL Configuration**:
   - Set **Site URL** to your production Vercel domain (e.g. `https://smart-decor.vercel.app` or your custom domain).
   - Add **Redirect URLs**:
     - `https://<your-vercel-domain>/admin/login`
     - `https://<your-vercel-domain>/admin/**`
2. **Authentication → Sign In / Providers**:
   - Keep **Allow new users to sign up** disabled so no public accounts can register.
3. **Authentication → Users**:
   - Confirm `admin@smartdecor.com` exists and is confirmed, matching `ADMIN_ALLOWED_EMAILS` and `public.admin_users`.
4. **Database & Storage**:
   - Migrations `202612250001` through `202612250014` are already applied to `suydcwdbgmtspqclnwqo` with RLS enabled on `admin_users`, `categories`, `works`, `work_images`, `hero_section`, `contact_settings`, `about_settings`, and storage buckets `work-images`, `hero-images`, and `about-images`.

---

## 6. Post-Deployment Verification
1. **Customer Website**:
   - `/` — Verify AnnouncementBar, Navbar, Hero image, Categories marquee, Our Highlights (if published highlights exist), About layered image stack, Contact section, Footer, and Back-to-Top button.
   - `/works` — Verify published works appear grouped by category (and drafts remain hidden).
   - `/categories` — Verify all categories load in the responsive grid.
   - `/about` — Verify Our Story, Vision & Mission, Why Choose Smart Decor, selected Works, and CTAs.
   - `/contact` — Verify dynamic contact details, `tel:`, `wa.me`, `mailto:`, and social links.
2. **Admin Authentication & Protection**:
   - Visit `/admin` while signed out → must redirect to `/admin/login`.
   - Sign in at `/admin/login` with `admin@smartdecor.com` → must redirect to `/admin`.
   - Verify **Sign out** returns to `/admin/login`.
3. **Image Upload & Persistence**:
   - Upload/replace an image in **Admin → My Work**, **Hero Section**, or **About**, save, and confirm it renders on the public site after a hard refresh.
   - Test on both desktop and Android mobile browsers.
