# System Architecture & Design Specification (DESIGN.md)

## 1. Interpretation of the Brief

The objective is to implement a robust, end-to-end Warehouse Management System (WMS) managing a 5×5 grid floor (25 locations total, indexed A1 through E5). 

Key physical & operational characteristics:
1. **Transient Transfer Point A1:** Pallets enter and depart the warehouse floor through A1. A1 is not used for static storage; instead, unloading operations return pallets to A1 where they immediately checkout of warehouse inventory.
2. **24 Storage Locations (B1–E5):** Each storage spot holds exactly one pallet at any given moment.
3. **Autonomous Shuttle Integration:** Pallet movements between transfer point A1 and destination storage cells complete instantaneously in this simulation, with shuttle telemetry persisted in the relational database.
4. **Role-Based Workflows:**
   - **Admin:** Unrestricted system access, user administration (creating staff accounts, modifying roles, resetting passwords, and removing user access), floor map, shuttle telemetry, and auditor dashboard.
   - **Auditor:** Read-only access to inspect the warehouse grid, review stored pallet metadata, and analyze the 7-day occupancy metrics dashboard.
   - **Technician:** Authorized to perform operational floor tasks: palletization/load at A1 to destination, and unload from storage back to A1.

---

## 2. Architecture & Data Relationships

### Database Schema (PostgreSQL in Hosted / SQLite in Evaluation)
```
  ┌───────────────┐               ┌────────────────────┐
  │   users_user  │               │     warehouse_     │
  ├───────────────┤               │       pallet       │
  │ id            │               ├────────────────────┤
  │ username      │               │ id                 │
  │ role          │               │ pallet_number (UQ) │
  │ email         │               │ barcode            │
  │ password      │               │ item_name          │
  │ is_active     │               │ quantity           │
  └───────────────┘               │ is_in_stock        │
                                  │ created_at         │
                                  └─────────┬──────────┘
                                            │ 1:1 (nullable)
                                            ▼
  ┌────────────────────┐          ┌────────────────────┐
  │ warehouse_shuttle  │          │warehouse_location  │
  ├────────────────────┤          ├────────────────────┤
  │ id                 │          │ id                 │
  │ identifier         │          │ code (UQ, A1-E5)   │
  │ status             │          │ row (1-5)          │
  │ battery_percentage │          │ col (A-E)          │
  │ updated_at         │          │ is_transfer_point  │
  └────────────────────┘          │ pallet_id (FK/1:1) │
                                  └────────────────────┘

  ┌─────────────────────────────────┐
  │   warehouse_occupancyhistory    │
  ├─────────────────────────────────┤
  │ id                              │
  │ date (UQ)                       │
  │ occupied_count (0-24)           │
  │ free_count (0-24)               │
  │ total_capacity (fixed 24)       │
  └─────────────────────────────────┘
```

---

## 3. Workflows & Backend Access Safeguards

### Authentication & Authorization
- Uses **JWT tokens** (`rest_framework_simplejwt`) with claims embedding role and username.
- Endpoint level permissions enforced via custom DRF permission classes:
  - `IsAdminRole`: Admin-only endpoints (`/api/auth/users/`).
  - `IsTechnicianOrAdmin`: Stock mutating actions (`/api/locations/<code:str>/load/` and `/api/locations/<code:str>/unload/`).
  - `IsAuditorOrAdmin`: Audit dashboards (`/api/dashboard/`).
  - `IsAuthenticated`: Read-only queries for map locations and shuttle status.

### Concurrency & Multi-Session Synchronization
- Load and unload mutations are wrapped in Django atomic database transactions (`@transaction.atomic`) with `select_for_update()` to prevent race conditions (such as double-loading two pallets into the same slot concurrently).
- The React frontend runs a background polling cycle (every 3 seconds) using `document.visibilityState` to pause polling when backgrounded. This guarantees cross-session updates propagate to active clients within 5 seconds under normal local/network conditions.

---

## 4. Historical Occupancy Chart Definition

The Auditor Dashboard provides a 7-day occupancy trend chart.
- **Capacity Base:** Fixed at **24 storage locations** (excluding transient waypoint A1).
- **Daily Value Definition:** Each day's record represents the end-of-day snapshot of pallets actively residing in warehouse storage locations.
- **Sample History Correlation:** Seed data supplies 7 reproducible daily snapshots demonstrating realistic occupancy growth (from 5 occupied spots up to 8 occupied spots). The current floor state correlates directly with today's snapshot.

---

## 5. Assumptions, Validation & Failure Handling

1. **A1 Constraint:** Any API or UI attempt to load a pallet directly into A1 or treat A1 as a storage slot returns an explicit 400 Bad Request error.
2. **Duplicate Pallet Protection:** An incoming pallet cannot share an active pallet number with any item currently in warehouse stock (`is_in_stock=True`).
3. **Accessibility:** Color alone is not used to convey state. Occupied locations feature clear "OCCUPIED" badges with product descriptions; free locations feature explicit "FREE" tags and distinct border treatments.
4. **Idempotent Seeding:** `python manage.py seed_demo` reads `EVAL_*` variables if present, updating existing demo accounts rather than creating duplicate records or crashing.

---

## 6. Trade-offs & Deferred Work
- **Hardware Integration:** Real-time PLC/industrial bus protocols (e.g. Modbus/OPC-UA) are omitted per the brief; shuttle operations execute immediately with database-backed status.
- **Physical Grid Animations:** CSS transitions indicate selection and status changes, but complex 3D / canvas shuttle path rendering was deferred in favor of bulletproof state synchronization and test reliability.
