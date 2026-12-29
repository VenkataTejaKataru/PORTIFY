# PORTIFY — AI-Powered Professional Portfolio Builder

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?style=flat-square&logo=prisma&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-8B5CF6?style=flat-square)

PORTIFY is a full-stack, dark glassmorphic SaaS platform that helps developers, designers, AI/ML engineers, data scientists, fresh graduates, and executives craft, customize, and publish professional portfolios and ATS-friendly resumes.

---

## Highlights

- **Premium Dark Glassmorphism Design System** — Obsidian canvas (`#080B14`), aurora lighting, translucent frosted glass layers, violet/cyan gradients, inspired by Linear, Framer, Apple, Stripe, and Vercel.
- **Advanced Framer Motion System** — Page transitions, scroll progress bar, staggered reveals, magnetic buttons, 3D card tilt, floating desktop glass widgets, spring modals, and `prefers-reduced-motion` support.
- **8 Functional Portfolio Templates** — Real React layouts driven by live data (never static screenshots):
  1. `Modern Developer` (bento dark engineering + terminal bar)
  2. `Minimal Professional` (Swiss editorial light serif/sans)
  3. `Creative Designer` (expressive chromatic gallery)
  4. `AI/ML Engineer` (neural obsidian cyan blueprint)
  5. `Data Scientist` (analytical emerald KPI layout)
  6. `Fresher Portfolio` (student/graduate career launchpad)
  7. `Corporate Professional` (executive light leadership layout)
  8. `Premium Dark Portfolio` (flagship glassmorphic aurora showcase)
- **8-Step Guided Portfolio Builder** — Personal Info, Education, Skills, Experience, Projects (with live GitHub repo importer), Certifications, Achievements, Social Profiles, validation & autosave.
- **Real-Time Split-Screen Live Editor** — Switch templates, accent palettes, fonts, reorder/hide sections, Desktop/Mobile preview, QR code share modal, and server-backed **AI Studio**.
- **ATS Resume Builder + PDF Export** — Reuse any portfolio across 4 ATS layouts and export a real server-generated PDF via `pdfkit` (plus clean browser print fallback).
- **One-Click Publishing & Real Analytics** — Custom slugs (`/p/:slug`), SEO metadata, QR codes, and real PostgreSQL-backed visitor tracking (hashed unique visitors, trends, referrers, project clicks).
- **Secure Backend & Admin Console** — JWT access/refresh token rotation, `bcryptjs` hashing, Zod validation, Helmet, CORS, rate limiting, and RBAC (`USER` / `ADMIN`).

---

## Project Structure

```text
PORTIFY/
├── .github/workflows/ci.yml   # GitHub Actions CI (Prisma + syntax + Vite build)
├── frontend/                  # React 18 + Vite + Tailwind + Framer Motion
│   ├── public/
│   ├── vercel.json            # SPA routing rewrites for Vercel
│   └── src/
│       ├── animations/        # Motion primitives (aurora, magnetic, 3D tilt, etc.)
│       ├── components/        # Navbar, Footer, Logo, Modal
│       ├── context/           # AuthContext, ToastContext
│       ├── dashboard/         # Dashboard, Portfolios, Builder, Resume, Analytics, Admin, Settings
│       ├── editor/            # Live split-screen editor + AI Studio
│       ├── hooks/             # useDebounce
│       ├── layouts/           # Floating glass sidebar layout
│       ├── pages/             # LandingPage, AuthPages, PublicPortfolioPage
│       ├── services/          # API client + clearly labeled demo data
│       ├── templates/         # 8 functional portfolio templates
│       └── App.jsx
├── backend/                   # Node.js + Express REST API
│   ├── config/                # Env, Prisma singleton, Cloudinary config
│   ├── controllers/           # Auth, Portfolio, Template, AI, Resume, Analytics, Integration, Admin
│   ├── middleware/            # JWT auth, RBAC, error handler, rate limiters, multer upload
│   ├── routes/                # REST routers
│   ├── services/              # Token, Email, AI, GitHub, PDF, QR, Upload services
│   └── server.js
├── prisma/
│   ├── schema.prisma          # 13 relational PostgreSQL models
│   └── seed.js                # Seeds 8 templates + default admin account
├── scripts/dev.js             # Zero-dependency parallel dev launcher
├── docker-compose.yml         # Local PostgreSQL 16 service
├── render.yaml                # Render Blueprint for backend + PostgreSQL
├── .env.example
├── LICENSE
└── package.json
```

---

## Quick Start (Run Locally)

### Prerequisites
- **Node.js 20+** and **npm**
- **PostgreSQL 16+** (local install **or** Docker Desktop via `docker-compose.yml`)

### 1. Clone & Install
```bash
git clone https://github.com/<YOUR_USERNAME>/PORTIFY.git
cd PORTIFY
npm run setup
```
`npm run setup` installs root, `backend/`, and `frontend/` dependencies and runs `prisma generate`.

### 2. Configure Environment Variables
```bash
cp .env.example .env
cp frontend/.env.example frontend/.env
```
Edit `.env` with your PostgreSQL `DATABASE_URL` and strong random JWT secrets:
```env
DATABASE_URL="postgresql://postgres:portify_dev_password@localhost:5432/portify?schema=public"
JWT_ACCESS_SECRET="replace-with-a-64-char-random-secret"
JWT_REFRESH_SECRET="replace-with-another-64-char-random-secret"
```
Optional integrations (server-side only — **never** put keys in `frontend/`):
- `OPENAI_API_KEY` or `GEMINI_API_KEY` (AI Content Assistant)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (Image uploads)
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` (Verification & password reset emails)
- `GITHUB_TOKEN` (Higher GitHub API rate limits)

### 3. Start PostgreSQL & Migrate
With Docker:
```bash
docker compose up -d
```
Or create a `portify` database in your local PostgreSQL instance, then run:
```bash
npm run prisma:migrate
npm run prisma:seed
```
Default seeded admin credentials (change immediately in production):
- **Email:** `admin@portify.demo` (override via `SEED_ADMIN_EMAIL`)
- **Password:** `Admin@Portify2026!` (override via `SEED_ADMIN_PASSWORD`)

### 4. Launch Both Servers (One Command)
```bash
npm run dev
```
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **Health Check:** http://localhost:5000/api/health

> **Demo Sandbox Mode:** Even before configuring PostgreSQL, the Landing Page, all 8 live template previews, and the clearly labeled **Demo Sandbox** (`Aarav Mehta — Demo`) run immediately in the browser. Real auth, publishing (`/p/:slug`), AI generation, PDFKit export, Cloudinary uploads, and analytics connect strictly to Express + PostgreSQL.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run setup` | Install root, backend, and frontend deps + generate Prisma client |
| `npm run dev` | Run backend (`:5000`) & frontend (`:5173`) concurrently |
| `npm run dev:backend` | Run Express backend with Nodemon |
| `npm run dev:frontend` | Run Vite frontend dev server |
| `npm run build` | Build production frontend bundle (`frontend/dist/`) |
| `npm run check:backend` | Syntax-check all backend & seed `.js` files |
| `npm run prisma:validate` | Validate `prisma/schema.prisma` |
| `npm run prisma:generate` | Generate Prisma Client |
| `npm run prisma:migrate` | Run database migrations |
| `npm run prisma:seed` | Seed the 8 templates and default admin user |

---

## Deployment

### Frontend → Vercel
1. Import the repo in [Vercel](https://vercel.com) with **Root Directory:** `frontend`.
2. Add env var: `VITE_API_URL=https://your-backend-url.onrender.com/api`.
3. `frontend/vercel.json` is already configured for React Router SPA rewrites.

### Backend + PostgreSQL → Render
1. Use the included `render.yaml` Blueprint in [Render](https://render.com).
2. Set `CLIENT_URL` and `PUBLIC_APP_URL` to your deployed Vercel frontend URL.
3. Run `npm run prisma:push && npm run prisma:seed` once from the Render Shell after provisioning.

---

## Security

- Password hashing with `bcryptjs` (cost factor 12)
- Short-lived JWT access tokens + SHA-256 hashed refresh token rotation
- Zod schema validation on every REST endpoint
- Rate limiting on API, Auth, and AI endpoints
- `helmet` security headers & explicit CORS allowlist
- Strict separation of server-side API keys (AI, Cloudinary, SMTP, GitHub)
- `.env` files ignored in `.gitignore` — never commit credentials

## License

Licensed under the [MIT License](LICENSE).
