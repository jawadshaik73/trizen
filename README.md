# CraftBridge — Service Provider Onboarding Portal

A full-stack Service Provider Onboarding & Verification Portal (inspired by platforms like Urban Company and ExtraHand) built with **React**, **TypeScript**, **Node.js**, **Express**, **MongoDB**, **JWT Authentication**, and **Tailwind CSS**.

---

## Tech Stack

### Frontend
- **UI Library**: React (`^19.0.0`), React DOM (`^19.0.0`), React Router DOM (`^7.1.5`)
- **Language & Build Tool**: TypeScript (`^5.7.3`), Vite (`@vitejs/plugin-react ^4.3.4`) with route-based lazy code splitting
- **Styling & Theme System**: Tailwind CSS (`^3.4.17`), PostCSS (`^8.4.49`), Autoprefixer (`^10.4.20`), Light/Dark mode (`class` strategy), custom Google Fonts (`Outfit`, `Plus Jakarta Sans`, `JetBrains Mono`)
- **Icons**: Custom duotone geometric SVG icon system (`frontend/src/components/icons/CustomIcons.tsx`) with 10 bespoke service-category emblems (zero generic icon libraries)
- **Networking & Validation**: Axios (`^1.7.9`) with JWT interceptor & protected Blob streaming, Zod (`^4.6.7`) form validation
- **OAuth Client**: Google Identity Services (`gsi/client`) integration

### Backend
- **Runtime & Framework**: Node.js (`>= 20`), Express (`^4.21.2`), TypeScript (`^5.7.3`), `tsx` (`^4.19.3`)
- **Database & ODM**: MongoDB (`7.0`), Mongoose (`^8.9.5`) for schemas, indexes & analytics aggregations, `mongodb-memory-server` (`^10.1.4`) for tests and optional zero-setup local dev
- **Validation & File Uploads**: Zod (`^4.6.7`), Multer (`^2.5.0`) multipart disk storage with size limits & magic-byte verification
- **Email & OAuth**: Nodemailer (`^10.6.4`) transactional SMTP + MongoDB `NotificationLog` fallback, `google-auth-library` (`^11.3.4`) ID token verification
- **Core Middleware**: `compression` (`^1.8.0`), `morgan` (`^1.10.0`), `dotenv` (`^16.4.7`)

### Security & Hardening
- **Authentication & Passwords**: `jsonwebtoken` (`^9.0.2`, pinned `HS256`), `bcryptjs` (`^2.4.3`, 12 salt rounds), strong password complexity checks, RBAC (`provider` / `admin`)
- **HTTP & Network Protections**: `helmet` (`^8.0.0` CSP, `nosniff`, `SAMEORIGIN`, `Referrer-Policy`), strict `cors` (`^2.8.5`) origin allowlist, `express-rate-limit` (`^7.5.0`) on global API, auth routes, and uploads
- **Injection & File Defense**: `sanitizeMongoInput` middleware (strips `$`, `.`, `__proto__`, null bytes), ReDoS regex escaping, HTML/CRLF escaping in emails, binary magic-byte file signature checks (`JPG`, `PNG`, `WebP`, `PDF`), and strict security headers on Nginx & document downloads

### API Docs, Testing & DevOps
- **API Documentation & Collections**: OpenAPI 3.0 via `swagger-ui-express` (`^5.0.1`), Postman Collection v2.1, Bruno Collection (`docs/api/`)
- **Automated Testing**: Vitest (`^4.1.12`) & Supertest (`^7.0.0`) integration + security regression test suite
- **Containers, Proxy & Deployment**: Docker & Docker Compose (`mongo:7.0`, `node:22-alpine`, `nginx:1.27-alpine`), Render blueprint (`render.yaml`), Windows CMD/PowerShell runners (`start-project.bat`, `start-project.ps1`, `EXECUTION_STEPS.md`)

---

## Key Features

### Service Provider Portal
- **Register & Login**: Email/password registration & login plus optional Google Sign-In (`POST /api/auth/google`).
- **Structured Profile Onboarding**:
  - Personal & business identity, hourly rate, and summary bio.
  - Multi-select **Service Categories** (10 curated trades with custom vector emblems).
  - Dynamic **Skills, Languages & Work History** builder.
  - **Service Location & Travel Radius** configuration (2–100 km).
- **Photo & Verification Vault**:
  - Drag-and-drop **Profile Photo** upload (`JPG`, `PNG`, `WebP`, max 5 MB).
  - Categorized **Verification Documents** upload (`Government ID`, `Trade License`, `Address Proof`, `Background Check`, `Work Portfolio` — `PDF/JPG/PNG/WebP`, max 10 MB) with authenticated inline document preview & deletion.
- **Application Readiness & Audit Trail**:
  - 6-point completeness meter (`0–100%`) preventing incomplete submissions.
  - Live application status (`draft`, `submitted`, `under_review`, `approved`, `rejected`), chronological status history, and prominent reviewer rejection remarks.
- **Edit Before Approval Lock**:
  - Providers can edit profile details, photos, and documents while in `draft`, `submitted`, `under_review`, or `rejected` states — and resubmit after addressing rejection remarks. Once `approved`, edits are locked on both the API (`403 PROFILE_LOCKED`) and UI.

### Admin Verification Console
- **Operations Dashboard**: Live MongoDB aggregations showing total applications, pending verification queue, approval rate, category distribution bars, and top coverage cities.
- **Search, Multi-Filter & Pagination**: Server-side debounced search across name, email, phone, skills, city, and application code (`CB-2026-XXXX`), plus filters by status, category, city, minimum experience, and sort order.
- **Dossier & Secure Document Inspection**: Full-screen review modal with inline authenticated PDF/image document viewer and download.
- **Approve / Reject with Mandatory Remarks**: Enforces actionable remarks when rejecting an application, records every decision in `statusHistory`, and dispatches email / in-app notifications.

### Bonus & Production Features
- **Email & In-App Notifications**: Uses `nodemailer` when SMTP credentials are provided; automatically records every notification in MongoDB (`NotificationLog`) visible from the header Alerts drawer.
- **Google Login**: Verifies Google Identity ID tokens via `google-auth-library`.
- **Interactive Swagger / OpenAPI 3.0 Docs**: Mounted at `/api-docs` (`/api-docs.json` for raw schema).
- **Docker & Cloud Ready**: Multi-stage Dockerfiles, Nginx reverse proxy, `docker-compose.yml`, and `render.yaml`.
- **Dark Mode**: Full Light & Dark theme toggle persisted in `localStorage`.

---

## Intentional Design System

Built strictly around four visual constraints:
1. **No Gradients**: Solid, flat elevated surfaces and crisp borders in both light (`#FAF8F5` Alabaster) and dark (`#121110` Obsidian Stone) themes.
2. **No Default Blue**: Brand identity anchored in **Deep Forest Spruce** (`#165B4A` / `#2DA082` mint) and **Burnt Terracotta** (`#C24E2B`).
3. **No Sharp Corners**: Generous rounded geometry (`10px`–`28px` radii and pill badges) across cards, inputs, tables, buttons, thumbnails, and chart bars.
4. **No Generic Icons**: Custom-crafted duotone SVG icon system (`frontend/src/components/icons/CustomIcons.tsx`) including bespoke vector emblems for every service category.

---

## Folder Structure

```text
TRIZEN/
├── backend/
│   ├── src/
│   │   ├── config/          # env validation, MongoDB connector, Swagger spec, categories
│   │   ├── controllers/     # HTTP controllers (auth, provider, admin, categories, notifications)
│   │   ├── middleware/      # JWT auth, RBAC authorize, Multer + magic-byte checks, Mongo sanitizer, Zod validator, error handler
│   │   ├── models/          # Mongoose schemas (User, ProviderProfile, NotificationLog)
│   │   ├── routes/          # Express route modules
│   │   ├── seeds/           # Idempotent demo seed (1 Admin + 11 sample Providers + sample PDF/SVG files)
│   │   ├── services/        # Business logic & email dispatch
│   │   ├── utils/           # ApiError, ApiResponse, JWT helpers, completeness calculator
│   │   ├── validators/      # Zod request schemas
│   │   ├── app.ts           # Express app setup
│   │   └── server.ts        # Bootstrapping & graceful shutdown
│   ├── tests/               # Vitest + Supertest + mongodb-memory-server integration tests
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/             # Typed Axios client + endpoint modules
│   │   ├── components/      # CustomIcons, UI primitives, AppShell, Provider & Admin widgets
│   │   ├── context/         # AuthContext & ThemeContext
│   │   ├── pages/           # Landing, Login, Register, Provider & Admin pages
│   │   ├── types/           # Shared TypeScript interfaces
│   │   └── utils/           # Formatting & Zod form validation
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .env.example
├── docs/api/
│   ├── Service_Provider_Onboarding_Portal.postman_collection.json
│   ├── Service_Provider_Onboarding_Portal.postman_environment.json
│   └── bruno/               # Complete Bruno API collection
├── docker-compose.yml
├── render.yaml
├── start-project.bat        # Windows CMD launcher
├── start-project.ps1        # PowerShell runner
├── EXECUTION_STEPS.md       # Step-by-step Windows CMD guide
├── .env.example
└── README.md
```

---

## Getting Started (Local Development)

### 1. Prerequisites
- **Node.js** `>= 20` and **npm** `>= 10`
- **MongoDB** running locally (`mongodb://localhost:27017`) or MongoDB Atlas URI
  *(Optional: if you don't have `mongod` installed locally, set `USE_MEMORY_DB=true` in `backend/.env` to run with an automatic in-memory MongoDB instance!)*

### 2. Install Dependencies & Configure Environment
```bash
npm run install:all
```

Copy the example environment files:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Review `backend/.env` and set a secure `JWT_SECRET` and your `MONGODB_URI` (or set `USE_MEMORY_DB=true` for zero-setup local evaluation).

### 3. Run Backend & Frontend
Open two terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5000) & Swagger (http://localhost:5000/api-docs)
npm run dev:backend

# Terminal 2 — Frontend React App (http://localhost:5173)
npm run dev:frontend
```

When `SEED_DEMO_DATA=true` and the database is empty, the server automatically seeds **1 Admin** and **11 realistic Providers** across all onboarding statuses (`draft`, `submitted`, `under_review`, `approved`, `rejected`) along with sample avatar SVGs and verification PDFs.

---

## Seeded Demo Credentials

| Role | Status | Email | Password |
| :--- | :--- | :--- | :--- |
| **Admin** | Active | `admin@craftbridge.io` | `Admin@12345` |
| **Provider** | Draft (Ready to edit & submit) | `meera.desai@craftbridge.io` | `Provider@123` |
| **Provider** | Rejected (Has reviewer remarks) | `sana.qureshi@craftbridge.io` | `Provider@123` |
| **Provider** | Submitted | `priya.nair@craftbridge.io` | `Provider@123` |
| **Provider** | Approved (Profile locked) | `arjun.mehta@craftbridge.io` | `Provider@123` |

---

## Running with Docker Compose

Start MongoDB, Express API, and Nginx-served React frontend in one command:
```bash
docker compose up --build
```
- Frontend App: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`
- Swagger UI: `http://localhost:5000/api-docs`

---

## API Documentation & Collections

- **Interactive Swagger UI**: `http://localhost:5000/api-docs`
- **Postman Collection & Environment**:
  - `docs/api/Service_Provider_Onboarding_Portal.postman_collection.json`
  - `docs/api/Service_Provider_Onboarding_Portal.postman_environment.json`
- **Bruno Collection**: `docs/api/bruno/`

---

## Automated Testing & Production Build

Run the backend integration test suite (Supertest + Vitest + MongoMemoryServer):
```bash
npm run test:backend
```

Build both backend and frontend for production:
```bash
npm run build
```
#   t r i z e n  
 