# houseFix (React + Node)

Repair-shop management system. Migrated from a Laravel 12 + MariaDB monolith
to a TypeScript stack.

## Stack

- **Frontend** — React 18 + Vite + TypeScript + Tailwind 3 + React Router 6 + TanStack Query 5 + React Hook Form + Zustand
- **Backend** — Node.js + Express + TypeScript + Drizzle ORM + PostgreSQL 18
- **Validation** — Zod (shared between web + api via `packages/schema`)
- **Auth** — Custom JWT (access 15 min in memory, refresh 7 days in httpOnly cookie) + bcrypt + email 2FA for managers + password reset
- **Email** — Nodemailer (Gmail SMTP for prod; console-log mock in dev when `MAIL_HOST` is empty)
- **AI** — Google Gemini proxy at `POST /api/ai/ask`
- **Monorepo** — pnpm workspaces

## Layout

```
apps/
  web/        React + Vite (port 5173)
  api/        Express + Drizzle (port 4000)
packages/
  schema/     Shared Zod schemas + TS types (web + api)
  db-schema/  Drizzle schema (api only)
tools/
  etl/        One-off MariaDB → Postgres migration scripts
```

## Quick start

```bash
# 1. Install
pnpm install

# 2. Set up .env (copy from .env.example)
cp .env.example .env

# 3. Create DB and run migrations
createdb housefix
pnpm db:migrate

# 4. Run dev (web on 5173, api on 4000)
pnpm dev
```

Open http://localhost:5173 — login with a seeded user
(e.g. `housefixf@gmail.com` / `secret123` if migrated from the source DB).
Manager logins go through 2FA — codes are logged to the api console when
no `MAIL_HOST` is set.

## Data migration

The `tools/etl/` scripts perform a one-way copy from the source Laravel
MariaDB `housefix` DB on `127.0.0.1:3306`.

```bash
pnpm --filter @housefix/etl start   # run ETL
pnpm --filter @housefix/etl verify  # row-count diff
pnpm --filter @housefix/etl exec tsx copy-uploads.ts  # copy /storage/app/public
```

Orphan FK rows (e.g. `attendances.user_id` referencing missing users) are
**remapped** to the first manager and logged to `tools/etl/etl-skipped.csv`.

## Modules (all 10 ported)

- **Auth** — `/login` → 2FA (managers) → role-based redirect
- **Dashboard** (manager) — KPIs from inventory movements with **fixed
  income math** (uses `price_at_time` per movement, not current price)
- **Inventory** — CRUD with image uploads via multer (5 MB, jpeg/png/webp)
- **POS** — transactional checkout with `SELECT ... FOR UPDATE`; uses
  **server-generated `sale_id` UUID** in `inventory_movements.reason`
- **Services** — kanban (recibido / revision+espera_refaccion / reparado),
  detail page with `react-to-print` PDF
- **Attendance** (manager) — daily check-in registry + CSV export with
  UTF-8 BOM
- **Cash Cuts** (manager) — daily reconciliation
- **Employees** (manager) — create new operational staff
- **Profile** — update name/email, change password, delete account
- **AI** — Gemini chat (`gemini-2.5-flash`, key in `.env`)

## Bug fixes carried over from Laravel

1. **`/api/login` 2FA bypass** — fixed: managers always go through 2FA on
   every login channel.
2. **Dashboard income wrong math** — fixed: `inventory_movements` now stores
   `price_at_time` and the dashboard sums `quantity × price_at_time`.
3. **POS `movement.reason` collision** — fixed: server-generated UUID per
   checkout, no more `time()`-based duplicates.

## Auth design (notes)

| Token | Lifetime | Storage |
|---|---|---|
| Access | 15 min | Memory (Zustand) — `Authorization: Bearer …` |
| Refresh | 7 days | httpOnly cookie `rt`, path-scoped to `/api/auth` |
| Pending-2FA | 10 min | Response body, sent back as Bearer to `/api/auth/2fa/verify` |

`/api/auth/refresh` requires the custom header `X-Refresh: 1` as a cheap CSRF
defense for the single cookie endpoint.

## Postgres specifics

- All Laravel ENUMs are `pgEnum` (`user_role`, `service_status`,
  `attendance_status`, `movement_type`, `payment_type`)
- Soft-delete on `inventories` via `is_active`
- All FKs use `ON DELETE RESTRICT` (no more silent orphans)
- Server runs with `TZ=America/Mexico_City` for parity with naïve datetimes
