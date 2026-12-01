# AI Workflow & Verification Summary (AI_USAGE.md)

## 1. Tools Used
- **Assistant:** Google Antigravity / Gemini coding agent
- **Development Environment:** Visual Studio Code & PowerShell Terminal
- **Role:** Architectural planning, boilerplate scaffolding, UI refinement, Playwright & Django test authoring, and documentation drafting.

---

## 2. Tasks Supported by AI
1. **Scaffolding & Architecture:**
   - Designed dual-database configuration supporting local evaluation with SQLite (respecting `SQLITE_PATH`) and hosted PostgreSQL (`DATABASE_URL`).
   - Structured Django models (`User`, `Location`, `Pallet`, `Shuttle`, `OccupancyHistory`) and idempotent `seed_demo` management command.
2. **API & Frontend Implementation:**
   - Implemented DRF views with `@transaction.atomic` + `select_for_update()` for pallet load/unload and custom RBAC permission classes.
   - Built React + TypeScript components (`Login`, `Navbar`, `WarehouseMap`, `LoadPalletModal`, `ShuttleStatus`, `AuditorDashboard` with ApexCharts, `UserAdmin`).
   - Added 3-second polling plus `visibilitychange` refresh for sub-5-second multi-session synchronization.
3. **Testing:**
   - Authored 7 Playwright E2E integration tests (`e2e/warehouse.spec.ts`) and 3 Django API unit tests (`warehouse/tests.py`).

---

## 3. Concrete Corrections & Human Verification

Every generated component and endpoint was reviewed, built (`npm run build`), and tested against running servers:
1. **Pallet Number Reuse Bug Fixed:**
   - *Issue:* `Pallet.pallet_number` initially had `unique=True` at the database column level, which caused an integrity error if an unloaded pallet (`is_in_stock=False`) had its physical pallet number reused in a later load.
   - *Fix:* Changed `pallet_number` to `db_index=True` (migration `0002_alter_pallet_pallet_number`) while keeping active uniqueness enforced via `Pallet.objects.filter(pallet_number=..., is_in_stock=True)`.
2. **Removed Client-Side Demo Passwords:**
   - *Issue:* Early Login UI drafts included quick-fill demo credential buttons containing hardcoded fallback passwords.
   - *Fix:* Removed all credential quick-fill buttons and passwords from `Login.tsx` so no passwords exist in frontend source code.
3. **Modal Form Reset During Background Polling:**
   - *Issue:* Including `freeLocations` in the `LoadPalletModal` `useEffect` dependency array could reset user-typed form inputs during 3-second background floor polling.
   - *Fix:* Restricted the reset effect to `[isOpen, initialDestination]`.
4. **UI Simplification & Theme Refinement:**
   - *Issue:* Initial generated UI had excessive pill badges, repetitive helper text (`"Empty Slot"`, `"Click to inspect"`), and hardcoded placeholder shuttle telemetry (`v2.4.0-iitb`, `48V LiFePO4`).
   - *Fix:* Stripped synthetic telemetry so `ShuttleStatus` displays only database-backed fields, replaced manual CSS bars with `react-apexcharts`, and refined the dark theme and navigation hierarchy.
5. **Playwright Strict-Mode & Evaluation Compliance:**
   - *Fix:* Omitted `webServer` from `playwright.config.ts` per evaluation spec, mapped `API_BASE_URL` / `VITE_API_BASE_URL` / `REACT_APP_API_BASE_URL`, fixed strict-mode locator ambiguities, and verified all 7 tests pass against fresh SQLite (`EVAL_*` credentials) on isolated ports.

---

## 4. Remaining Uncertainty & Limitations
- Live cloud deployment (hosted UI & API HTTPS URLs) still needs to be completed and smoke-tested before submitting the Google Form.
- Hardware telemetry (battery drain, shuttle motion) is simulated via persistent database records rather than physical industrial bus integration.
