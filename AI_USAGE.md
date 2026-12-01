# AI Workflow & Verification (`AI_USAGE.md`)

## Tools Used
- **Google Antigravity (Gemini coding agent)** in VS Code for initial project setup, coding assistance, test scaffolding, and documentation.

## Tasks Supported
- **Backend (`wms-api`):** Initial Django setup, database configuration, API endpoints, and role-based permissions.
- **Frontend (`wms-ui`):** React + TypeScript UI setup, component styling, floor polling, and ApexCharts integration.
- **Testing & Docs:** Playwright E2E setup, Django API tests

## Verification & Corrections Made
Every generated file was reviewed, built (`npm run build`), and tested against both local SQLite and the live Render/Neon deployment:
- **PostgreSQL Unload `500` Fix:** Removed `.select_related('pallet')` from `select_for_update()` in `UnloadPalletView` (SQLite ignores row locks, while PostgreSQL rejects `FOR UPDATE` on nullable outer joins).
- **Pallet Reuse Fix:** Changed `Pallet.pallet_number` from `unique=True` to `db_index=True` (migration `0002`) so unloaded pallet numbers can be reused while active stock stays unique.
- **UI & Modal Fixes:** Removed hardcoded shuttle specs, fixed `LoadPalletModal` resetting inputs during 3s background polling, and tightened Playwright strict-mode selectors.

## Limitations & Uncertainty
- Hosted API runs on Render's free tier (~30–50s cold start after idle sleep).
- Shuttle telemetry and transfers are database-backed without physical hardware integration.
