# Warehouse Management System (WMS) - Frontend UI

A responsive React + TypeScript Single Page Application (SPA) built with Vite, Tailwind CSS, and ApexCharts for the 5×5 Automated Warehouse Floor System.

## Repositories & Hosted Services
- **UI Repository:** [https://github.com/sandeshkhairnar/wms-ui](https://github.com/sandeshkhairnar/wms-ui)
- **API Repository:** [https://github.com/sandeshkhairnar/wms-api](https://github.com/sandeshkhairnar/wms-api)
- **Hosted UI Application:** [https://wmsportal.vercel.app/](https://wmsportal.vercel.app/)
- **Hosted API Application:** [https://wms-api-1bry.onrender.com/](https://wms-api-1bry.onrender.com/)
- **Browser Login URL:** [https://wmsportal.vercel.app/](https://wmsportal.vercel.app/)
- **Backend Setup Instructions:** Refer to [wms-api README.md](https://github.com/sandeshkhairnar/wms-api/blob/main/README.md).
- **Architecture & Design:** See [DESIGN.md](./DESIGN.md).
- **AI Workflow & Verification:** See [AI_USAGE.md](./AI_USAGE.md).

---

## Supported Runtimes
- **Node.js:** v18+ / v20+ / v24+ (tested on Node.js v24.19.0, npm 11.17.0)
- **Browsers:** Chromium (Desktop & Mobile viewports)

---

## Local Execution Instructions

The project supports the evaluation conventions:
- `npm install`
- `npm start` (honours `HOST` and `PORT` environment variables)
- `npm test` (noninteractive Playwright test suite with JSON reporting)

### 1. Installation
```bash
npm install
```

### 2. Start Development Server
```bash
# Starts Vite server respecting HOST and PORT
npm start
```
*(Binds to `http://0.0.0.0:3000` by default, or the `HOST` and `PORT` supplied by the environment).*

### 3. Run Playwright E2E Tests
Start the Django API and Vite UI servers first (Playwright does not launch a competing `webServer`), then run:
```bash
npm test
```
The test suite executes headlessly against Chromium using the JSON reporter respecting `PLAYWRIGHT_JSON_OUTPUT_FILE`.

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `HOST` | Server bind host | `0.0.0.0` |
| `PORT` | Frontend dev server port | `3000` |
| `API_BASE_URL` / `VITE_API_BASE_URL` / `REACT_APP_API_BASE_URL` | Backend API base URL | `http://127.0.0.1:8000` |
| `UI_BASE_URL` / `BASE_URL` | Target URL for Playwright tests | `http://localhost:3000` |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | Path for Playwright JSON output | `playwright-report/results.json` |
| `EVAL_ADMIN_USERNAME` | Evaluation Admin Username | `demo_admin` |
| `EVAL_ADMIN_PASSWORD` | Evaluation Admin Password | Local disposable fallback |
| `EVAL_AUDITOR_USERNAME` | Evaluation Auditor Username | `demo_auditor` |
| `EVAL_AUDITOR_PASSWORD` | Evaluation Auditor Password | Local disposable fallback |
| `EVAL_TECHNICIAN_USERNAME` | Evaluation Technician Username | `demo_technician` |
| `EVAL_TECHNICIAN_PASSWORD` | Evaluation Technician Password | Local disposable fallback |

---

## Demo Accounts
- **Admin:** `demo_admin`
- **Auditor:** `demo_auditor`
- **Technician:** `demo_technician`

*(Hosted passwords are are submitted separately in the form).*

---

## Test Scenarios & Recorded Results

### Frontend E2E Suite (`npm test` — Playwright Chromium)
Executed against fresh local SQLite database (`SQLITE_PATH`), `seed_demo` with `EVAL_*` environment variables, and live Django + Vite servers:
- **Result:** **7 passed (0 failed, 0 skipped)** in `14.4s`
- **JSON Output:** Verified full report written to `PLAYWRIGHT_JSON_OUTPUT_FILE`.

Covered flows in [e2e/warehouse.spec.ts](./e2e/warehouse.spec.ts):
1. **Authentication & Floor Map:** Technician login, 5×5 floor render, legend, and transfer point `A1` badge.
2. **Stock Operations:** Load pallet into storage via A1, inspect pallet metadata, and unload back to A1.
3. **Shuttle Status:** Database-backed `SHUTTLE-01` identifier, `IDLE` status, and battery level.
4. **Auditor Access:** Read-only UI enforcement, occupancy metrics, ApexCharts 7-day stacked capacity chart, and pallet inventory table.
5. **Admin Privileges:** User management table listing seeded accounts and creation modal.
6. **Multi-Session Sync:** Concurrent Technician + Auditor browser contexts verifying floor updates propagate within 5 seconds via polling.
7. **Backend Safeguards:** Direct API checks confirming `403` RBAC restrictions and `400` rejection of storage loads into `A1`.

### Backend Unit Suite (`python manage.py test`)
- **Result:** **Ran 3 tests in 5.040s — OK** (covering idempotent seeding, RBAC endpoints, and A1/reuse safeguards).

---

## Known Limitations
- Hardware bus communication is represented via persistent database records; physical hardware integration and movement animations are omitted per brief guidelines.
- The hosted API runs on Render's free tier, which spins down after inactivity; the initial API request after idle periods may experience a 30–50 second cold start.
