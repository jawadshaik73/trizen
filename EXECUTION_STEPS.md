# Step-by-Step Project Execution Guide (Windows CMD)

Run every step below inside **Windows Command Prompt (`cmd`)** from the project root directory.

---

## Step 1: Open Project Folder & Verify Toolchain

```cmd
cd /d c:\Users\jawad\Downloads\TRIZEN
node -v
npm -v
```

Expected: Node.js `v20+` and npm `10+`.

---

## Step 2: Verify Environment Files

Environment files are already configured for immediate local startup:
- `backend\.env` (`USE_MEMORY_DB=true` for zero-setup local MongoDB, `SEED_DEMO_DATA=true`, `PORT=5000`)
- `frontend\.env` (`VITE_API_URL=/api`)

If you ever need to reset them from templates in CMD:

```cmd
copy /Y backend\.env.example backend\.env
copy /Y frontend\.env.example frontend\.env
```

> **Using an external MongoDB / MongoDB Atlas instead of in-memory DB?**
> Set `USE_MEMORY_DB=false` and update `MONGODB_URI=` in `backend\.env`.

---

## Step 3: Install Dependencies (if `node_modules` are missing)

```cmd
npm --prefix backend install
npm --prefix frontend install
```

---

## Step 4: Typecheck, Build & Run Automated Integration Tests in CMD

```cmd
npm --prefix backend run typecheck
npm --prefix backend run build
npm --prefix backend test
npm --prefix frontend run typecheck
npm --prefix frontend run build
```

Expected: All 6 integration tests in `backend\tests\api.test.ts` pass and both `backend\dist` and `frontend\dist` compile cleanly.

---

## Step 5: Start the Complete Project

### Option A — One-Command CMD Launcher (Recommended)
Double-click `start-project.bat` or run in CMD:

```cmd
start-project.bat
```

This checks Node/npm, verifies `.env` and `node_modules`, builds the backend, and opens two dedicated CMD windows for the Backend API (`5000`) and Frontend UI (`5173`).

### Option B — Manual Two-Terminal CMD Startup
**CMD Window 1 (Backend API + Auto-Seed + Swagger):**
```cmd
cd /d c:\Users\jawad\Downloads\TRIZEN\backend
npm run dev
```

**CMD Window 2 (Frontend Vite Dev Server):**
```cmd
cd /d c:\Users\jawad\Downloads\TRIZEN\frontend
npm run dev
```

### Option C — PowerShell Single-Window Runner
```powershell
powershell -ExecutionPolicy Bypass -File .\start-project.ps1 -RunTests
```

---

## Step 6: Verify Running Endpoints in CMD

Once both servers are running, test them from a CMD prompt:

```cmd
curl http://localhost:5000/api/health
curl http://localhost:5000/api/categories
```

Open in your browser:
- **Portal UI**: `http://localhost:5173`
- **Swagger / OpenAPI Docs**: `http://localhost:5000/api-docs`
- **API Health**: `http://localhost:5000/api/health`

---

## Step 7: Test Complete User Flows with Seeded Demo Credentials

1. Open `http://localhost:5173/login`.
2. Click any **One-Click Demo Account** card or enter credentials manually:
   - **Admin Reviewer**: `admin@craftbridge.io` / `Admin@12345`
   - **Provider (Draft)**: `meera.desai@craftbridge.io` / `Provider@123`
   - **Provider (Rejected w/ Remarks)**: `sana.qureshi@craftbridge.io` / `Provider@123`
   - **Provider (Approved & Locked)**: `arjun.mehta@craftbridge.io` / `Provider@123`
3. **Provider Flow**: Register a new provider -> Complete 4-tab profile (Identity, Categories, Skills & Experience, Service Location) -> Upload Profile Photo & Government ID -> Submit for Verification -> Check Alerts drawer.
4. **Admin Flow**: Log in as Admin -> View Dashboard Stats & Category Charts -> Search/Filter/Paginate Providers -> Inspect Uploaded PDF/Image Documents -> Reject with mandatory remarks or Approve -> Confirm Provider profile locks after approval.

---

## Step 8: Optional Docker Compose Run

```cmd
cd /d c:\Users\jawad\Downloads\TRIZEN
docker compose up --build
```
