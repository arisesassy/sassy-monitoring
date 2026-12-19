# SASSY Monitoring

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

IoT monitoring website and operator documentation for fabric and leather ecoprint steaming.
Pemantauan IoT dan dokumentasi operator untuk pengukusan ecoprint kain dan kulit.

Live site: [https://www.sassy.biz.id](https://www.sassy.biz.id) ·
Operator guide: [https://www.sassy.biz.id/guide](https://www.sassy.biz.id/guide)

---

<a id="english"></a>

## English

### Overview

SASSY Monitoring is the web application for an ESP32-S3 based ecoprint steamer. The device controls and protects the steaming process locally at the physical panel. This web application provides the public product pages, operator documentation, realtime monitoring, session history, and the admin workflow for reviewing PID parameter proposals.

The web dashboard does not replace the physical safety controls on the device. Operators should follow the in-app guide at `/guide` and the safety instructions for the actual machine before use.

### Features

- Public landing page with device, system architecture, schematic, components, team, FAQ, and guide links.
- Public operator guide at `/guide` covering safety, network connection, operation, troubleshooting, and maintenance.
- Admin authentication with a login-only flow. There is no public registration. Admin accounts are created manually in Supabase Auth.
- Protected dashboard for realtime temperature, machine status, burner state, PID output, remaining time, process progress, alerts, and session control.
- Session history archive for completed or stopped sessions, with CSV export from the dashboard UI.
- PID parameter workflow. A training request creates `pending_review` proposals. An admin compares them with the active parameters and approves one proposal before it becomes `active`.
- Supabase Realtime updates for `telemetry` and `pid_parameters` while the dashboard is open.
- Supabase keepalive support through GitHub Actions and a protected `/api/keepalive` endpoint.

### Routes

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing page |
| `/guide` | Public | Operator guide |
| `/login` | Public | Admin login |
| `/dashboard` | Protected | Realtime monitoring and session control |
| `/history` | Protected | Session history archive |
| `/profile` | Protected | Admin profile |
| `/api/train-pid` | Authenticated admin session | Server-side proxy to the FastAPI training service |
| `/api/keepalive` | Bearer secret | Internal Supabase keepalive check |

Protected pages are checked by `proxy.ts` and by the client auth guard. Unauthorized visitors are redirected to `/login` with a `redirectTo` parameter.

### Architecture and data flow

```text
ESP32-S3 device
  ├─ HTTP POST telemetry ───────────────► Supabase: telemetry, sessions
  ├─ Polls session_control ─────────────► Supabase: session_control
  └─ Polls active PID at session start ─► Supabase: pid_parameters

Supabase Realtime (telemetry, pid_parameters)
  └─► Next.js dashboard in the admin browser

Admin dashboard
  └─► POST /api/train-pid (Next.js server route, FASTAPI_SECRET)
        └─► FastAPI service on Render
              └─► Writes pending_review rows to pid_parameters

GitHub Actions (every 3 days)
  └─► Pings Supabase REST to reduce free tier pause risk
```

Current training note: the FastAPI endpoint currently uses a simulated optimization step and candidate PID values. The real model inference still needs to replace the marked TODO block in `backend/main.py` when trained model assets are ready.

### Tech stack

- Frontend: Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, shadcn/ui components, Radix UI, Lucide icons, Recharts, Motion, GSAP, and Lenis.
- Database and auth: Supabase PostgreSQL, Supabase Auth, Row Level Security, and Realtime.
- Training backend: FastAPI, Uvicorn, Pydantic, and the Supabase Python client in `backend/`.
- Firmware: ESP32-S3 device code is developed outside this repository. The expected device contract is documented in [`FIRMWARE_CHANGELOG.md`](FIRMWARE_CHANGELOG.md).
- Deployment: Vercel for the Next.js application and Render for the FastAPI service.

### Local development

Requirements:

- Node.js 20.9 or newer
- npm
- Python 3.11 or newer, only if you run the FastAPI backend locally
- A Supabase project, unless you only want to inspect static pages without live data

Install dependencies and start the web application:

```bash
npm install
cp .env.example .env.local
npm run dev
```

On Windows PowerShell, copy the example file with:

```powershell
Copy-Item .env.example .env.local
```

Then open [http://localhost:3000](http://localhost:3000).

Useful scripts:

```bash
npm run dev          # Start the Next.js development server
npm run lint         # Run ESLint
npm run build        # Create a production build
npm run start        # Start the production server locally
npm run db:status    # List remote Supabase migration status
npm run db:push      # Apply supabase/migrations to the linked project
```

Supabase setup details, including migrations and the initial schema file, are documented in [`supabase/README.md`](supabase/README.md). Run `npx supabase login` and `npx supabase link --project-ref <your-project-ref>` once before using the database scripts.

### Environment variables

Frontend variables live in `.env.local`. Start from [`.env.example`](.env.example) and never commit real secrets.

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Public anon key used by the browser client |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical site URL. Defaults to `https://www.sassy.biz.id` |
| `FASTAPI_URL` | For PID training | Server-side URL of the FastAPI service. Preferred over the public fallback |
| `NEXT_PUBLIC_FASTAPI_URL` | No | Fallback FastAPI URL supported by `/api/train-pid` |
| `FASTAPI_SECRET` | For PID training | Shared secret kept only on the server. It must match the backend value |
| `KEEPALIVE_SECRET` | For `/api/keepalive` | Bearer secret for the internal keepalive endpoint |

FastAPI backend variables:

| Variable | Required | Notes |
|---|---|---|
| `SUPABASE_URL` | Yes | Same Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only key. Never expose it in the frontend |
| `FASTAPI_SECRET` | Yes | Must match the Next.js server value |
| `ENABLE_API_DOCS` | No | Set to `true` only when API docs are intentionally enabled |

GitHub Actions keepalive secrets:

| Secret | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase REST base URL for the scheduled ping |
| `SUPABASE_ANON_KEY` | Anon key used by the keepalive workflow |

### Backend service

The training service lives in [`backend/`](backend/). For local runs:

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Endpoints:

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/` | No | Service information |
| `GET` | `/health` | No | Health check and configuration diagnostics |
| `POST` | `/train-pid` | Bearer `FASTAPI_SECRET` | Create PID proposals with status `pending_review` |

See [`backend/README.md`](backend/README.md) for Render deployment details and endpoint examples.

### Deployment

Frontend on Vercel:

1. Import this repository in Vercel.
2. Set the frontend environment variables listed above.
3. Deploy with the default Next.js settings.

Backend on Render:

1. Create a Python web service from this repository.
2. Set the root directory to `backend`.
3. Use `pip install -r requirements.txt` as the build command.
4. Use `uvicorn main:app --host 0.0.0.0 --port $PORT` as the start command.
5. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `FASTAPI_SECRET`.
6. Set the same secret and backend URL in the Next.js deployment.

The GitHub Actions workflow in [`.github/workflows/keepalive.yml`](.github/workflows/keepalive.yml) runs every three days and can also be started manually.

### Project structure

```text
app/
  (admin)/          Protected dashboard, history, and profile pages
  api/              Train PID proxy and keepalive endpoints
  guide/            Public operator guide
  login/            Admin login page
  page.tsx          Public landing page
components/
  dashboard/        Admin dashboard UI
  guide/            Operator guide UI
  landing/          Landing page sections
  providers/        Session, telemetry, notification, and scroll providers
  seo/              Structured data components
  ui/               Shared UI primitives
lib/
  hooks/            Supabase realtime and session hooks
  guide-content.ts  Operator guide copy
backend/            FastAPI PID training service
supabase/
  migrations/       Database migrations
  schema.sql        Initial schema for manual setup
public/images/      Landing, device, and login imagery
.github/workflows/  Supabase keepalive workflow
```

### Security notes

- Do not commit `.env.local`, service role keys, FastAPI secrets, or database passwords.
- Keep `SUPABASE_SERVICE_ROLE_KEY` only in backend or server environments.
- Treat Row Level Security policies as the security boundary. Do not weaken them just to make device integration easier without an explicit security review.
- The public guide is documentation only. It does not replace operator training or the physical safety procedure for LPG, steam, heat, and electrical hazards.

### License

No open-source license file is included in this repository. Treat the project as private unless the owner states otherwise.

---

<a id="bahasa-indonesia"></a>

## Bahasa Indonesia

### Gambaran umum

SASSY Monitoring adalah aplikasi web untuk alat pengukusan ecoprint berbasis ESP32-S3. Kendali dan pengaman proses berada di panel fisik alat. Aplikasi web ini menyediakan halaman publik, panduan operator, pemantauan realtime, arsip riwayat sesi, dan alur peninjauan parameter PID oleh admin.

Dashboard web tidak menggantikan pengaman fisik pada alat. Operator tetap harus mengikuti panduan pada `/guide` dan prosedur keselamatan mesin yang sebenarnya sebelum memakai alat.

### Fitur utama

- Halaman publik berisi perangkat, arsitektur sistem, skema, komponen, tim, FAQ, dan tautan panduan.
- Panduan operator publik di `/guide` untuk keselamatan, jaringan, pengoperasian, troubleshooting, dan maintenance.
- Login admin tanpa pendaftaran publik. Akun dibuat manual di Supabase Auth.
- Dashboard terproteksi untuk suhu realtime, status mesin, status burner, output PID, sisa waktu, progres proses, notifikasi, dan kendali sesi.
- Arsip riwayat sesi yang dapat dipantau admin.
- Alur PID dua tahap. FastAPI membuat usulan `pending_review`, lalu admin membandingkan dan menyetujui usulan tersebut menjadi `active`.
- Pembaruan Supabase Realtime untuk tabel `telemetry` dan `pid_parameters` saat dashboard terbuka.

### Alur data singkat

1. ESP32-S3 mengirim telemetri ke Supabase melalui HTTP POST.
2. Dashboard membaca telemetri melalui Supabase Realtime.
3. Admin dapat mengirim perintah sesi melalui dashboard atau panel fisik alat.
4. Saat admin meminta training PID, Next.js memanggil FastAPI di Render melalui route server `/api/train-pid`.
5. FastAPI menulis usulan parameter ke `pid_parameters` dengan status `pending_review`.
6. Admin menyetujui usulan agar menjadi `active`. Alat membaca parameter aktif pada awal sesi.
7. GitHub Actions memberi ping berkala ke Supabase setiap tiga hari untuk mengurangi risiko pause pada free tier.

Catatan training: endpoint FastAPI saat ini masih memakai simulasi optimasi dan nilai kandidat PID. Inferensi model asli perlu mengganti blok TODO di `backend/main.py` setelah model terlatih siap dipakai.

### Rute halaman

| Rute | Akses | Fungsi |
|---|---|---|
| `/` | Publik | Halaman utama |
| `/guide` | Publik | Panduan penggunaan operator |
| `/login` | Publik | Login admin |
| `/dashboard` | Terproteksi | Monitoring realtime dan kendali sesi |
| `/history` | Terproteksi | Arsip riwayat sesi |
| `/profile` | Terproteksi | Profil admin |
| `/api/train-pid` | Sesi admin | Proxy server ke FastAPI |
| `/api/keepalive` | Bearer secret | Pemeriksaan keepalive internal |

### Menjalankan secara lokal

Siapkan Node.js 20.9 atau lebih baru. Untuk backend lokal, siapkan juga Python 3.11 atau lebih baru.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Di PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Isi `.env.local` dari Supabase Dashboard, lalu buka [http://localhost:3000](http://localhost:3000).

Perintah yang sering dipakai:

```bash
npm run dev
npm run lint
npm run build
npm run db:status
npm run db:push
```

Panduan Supabase yang lebih rinci ada di [`supabase/README.md`](supabase/README.md). Backend FastAPI dapat dijalankan dari folder `backend` dengan perintah berikut:

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Detail deploy backend ada di [`backend/README.md`](backend/README.md).

### Variabel lingkungan

Variabel frontend yang utama adalah `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Untuk training PID, server Next.js juga membutuhkan `FASTAPI_URL` dan `FASTAPI_SECRET`. Gunakan nilai secret yang sama pada backend.

Variabel backend yang wajib adalah `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, dan `FASTAPI_SECRET`. Kunci `service_role` hanya boleh berada di lingkungan server atau backend. Jangan pernah menaruh kunci tersebut pada kode frontend atau commit ke Git.

### Deployment

Frontend dideploy ke Vercel dari root repository. Backend FastAPI dideploy ke Render dengan root directory `backend`. Workflow GitHub Actions pada [`.github/workflows/keepalive.yml`](.github/workflows/keepalive.yml) berjalan setiap tiga hari dan membutuhkan secret `SUPABASE_URL` serta `SUPABASE_ANON_KEY`.

### Keamanan dan keselamatan

- Jangan commit file `.env.local` atau kredensial Supabase.
- Akun dashboard hanya untuk operator atau admin yang terdaftar. Tidak ada registrasi publik.
- Kebijakan Row Level Security adalah batas keamanan utama database. Jangan longgarkan hanya demi kemudahan integrasi perangkat tanpa peninjauan keamanan.
- Panduan web adalah dokumentasi. Panduan ini tidak menggantikan pelatihan operator maupun prosedur keselamatan fisik untuk gas LPG, uap panas, dan listrik.

### Lisensi

Repository ini belum menyertakan file lisensi open source. Anggap proyek ini privat kecuali pemilik menyatakan lain.
